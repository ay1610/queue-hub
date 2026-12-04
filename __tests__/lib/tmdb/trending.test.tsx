import React from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import {
  HydrationBoundary,
  QueryClient,
  QueryClientProvider,
  dehydrate,
} from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useInfiniteTrending } from "@/lib/tmdb/hooks";
import { trendingInfiniteOptions } from "@/lib/tmdb/trending";
import type { MediaType } from "@/lib/tmdb/adapter";

const TOTAL_PAGES = 2;

/** Stubs `fetch` with a TMDB trending endpoint, and returns the mock. */
function mockTrending() {
  const fetchMock = vi.fn<typeof fetch>(async (input) => {
    const page = Number(new URL(String(input), "http://test").searchParams.get("page"));
    return new Response(
      JSON.stringify({
        page,
        total_pages: TOTAL_PAGES,
        total_results: TOTAL_PAGES * 20,
        results: [{ id: page * 100 }],
      }),
      { status: 200 }
    );
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const requestedPages = (fetchMock: ReturnType<typeof mockTrending>) =>
  fetchMock.mock.calls.map(([input]) => new URL(String(input), "http://test").searchParams.get("page"));

afterEach(() => vi.unstubAllGlobals());

describe.each<MediaType>(["movie", "tv"])("trending feed query for %s", (mediaType) => {
  it("is read from the cache a server prefetch seeded, then pages on demand", async () => {
    const fetchMock = mockTrending();
    const server = new QueryClient();
    await server.prefetchInfiniteQuery(trendingInfiniteOptions(mediaType));
    expect(requestedPages(fetchMock)).toEqual(["1"]);
    expect(String(fetchMock.mock.calls[0][0])).toContain(`/trending/${mediaType}/week`);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={new QueryClient()}>
        <HydrationBoundary state={dehydrate(server)}>{children}</HydrationBoundary>
      </QueryClientProvider>
    );
    const { result } = renderHook(() => useInfiniteTrending(mediaType), { wrapper });

    // Page 1 arrives with the hydrated cache, with no second fetch.
    expect(result.current.data?.pages.map((p) => p.page)).toEqual([1]);
    expect(result.current.hasNextPage).toBe(true);
    expect(requestedPages(fetchMock)).toEqual(["1"]);

    await act(async () => {
      await result.current.fetchNextPage();
    });

    await waitFor(() => expect(result.current.data?.pages.map((p) => p.page)).toEqual([1, 2]));
    expect(requestedPages(fetchMock)).toEqual(["1", "2"]);
    expect(result.current.hasNextPage).toBe(false);
  });
});
