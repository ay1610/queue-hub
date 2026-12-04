import React from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TitleEnrichmentApiError, useTitleEnrichment } from "@/lib/title-enrichment/hooks";
import type { TitleEnrichment, TitleRef } from "@/lib/title-enrichment/types";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

const enrichment = (runtimeMinutes: number): TitleEnrichment => ({
  imdbId: "tt1",
  runtimeMinutes,
  rating: null,
});

function stubEnrichmentApi() {
  const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
    const { titles } = JSON.parse(init.body as string) as { titles: TitleRef[] };
    const data = Object.fromEntries(titles.map((t) => [`${t.mediaType}:${t.id}`, enrichment(t.id)]));
    return new Response(JSON.stringify({ data }), { status: 200 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const movies = (from: number, count: number): TitleRef[] =>
  Array.from({ length: count }, (_, i) => ({ id: from + i, mediaType: "movie" }));

const requestedIds = (fetchMock: ReturnType<typeof stubEnrichmentApi>, call: number) =>
  (JSON.parse(fetchMock.mock.calls[call][1].body as string) as { titles: TitleRef[] }).titles.map(
    (t) => t.id
  );

afterEach(() => vi.unstubAllGlobals());

describe("useTitleEnrichment", () => {
  it("sends one request per 20 Titles and merges the keyed results", async () => {
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      const { titles } = JSON.parse(init.body as string) as { titles: TitleRef[] };
      const data = Object.fromEntries(
        titles.map((t) => [`${t.mediaType}:${t.id}`, enrichment(t.id)])
      );
      return new Response(JSON.stringify({ data }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);
    const titles: TitleRef[] = Array.from({ length: 25 }, (_, i) => ({
      id: i + 1,
      mediaType: "movie",
    }));

    const { result } = renderHook(() => useTitleEnrichment(titles), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls.every(([url]) => url === "/api/title-enrichment")).toBe(true);
    expect(Object.keys(result.current.data)).toHaveLength(25);
    expect(result.current.data["movie:25"].runtimeMinutes).toBe(25);
  });

  it("makes no request for no Titles", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useTitleEnrichment([]), { wrapper });

    expect(result.current.data).toEqual({});
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("surfaces the server's error code instead of UNKNOWN_ERROR", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              error: "nope",
              code: "AUTH_REQUIRED",
              timestamp: "2026-01-01T00:00:00Z",
            }),
            { status: 401 }
          )
      )
    );
    const titles: TitleRef[] = [{ id: 1, mediaType: "tv" }];

    const { result } = renderHook(() => useTitleEnrichment(titles), { wrapper });

    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(result.current.error).toBeInstanceOf(TitleEnrichmentApiError);
    expect(result.current.error).toMatchObject({
      code: "AUTH_REQUIRED",
      status: 401,
      message: "nope",
    });
  });

  it("falls back to UNKNOWN_ERROR only when the error body is not JSON", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response("<html>bad gateway</html>", { status: 400, statusText: "Bad Request" })
      )
    );
    const titles: TitleRef[] = [{ id: 1, mediaType: "tv" }];

    const { result } = renderHook(() => useTitleEnrichment(titles), { wrapper });

    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(result.current.error).toMatchObject({ code: "UNKNOWN_ERROR", status: 400 });
  });

  it("asks only for the new Titles when a short page is followed by another page", async () => {
    const fetchMock = stubEnrichmentApi();
    const client = new QueryClient();
    const own = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const page1 = movies(1, 19);
    const bothPages = [...page1, ...movies(100, 20)];

    const { result, rerender } = renderHook(({ titles }) => useTitleEnrichment(titles), {
      wrapper: own,
      initialProps: { titles: page1 },
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    rerender({ titles: bothPages });
    await waitFor(() => expect(Object.keys(result.current.data)).toHaveLength(39));

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(requestedIds(fetchMock, 1)).toEqual(movies(100, 20).map((t) => t.id));
  });

  it("keeps an in-flight request when the next page arrives before it answers", async () => {
    const fetchMock = stubEnrichmentApi();
    const client = new QueryClient();
    const own = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const page1 = movies(1, 19);

    const { result, rerender } = renderHook(({ titles }) => useTitleEnrichment(titles), {
      wrapper: own,
      initialProps: { titles: page1 },
    });
    rerender({ titles: [...page1, ...movies(100, 20)] });
    await waitFor(() => expect(Object.keys(result.current.data)).toHaveLength(39));

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(requestedIds(fetchMock, 0)).toEqual(page1.map((t) => t.id));
    expect(requestedIds(fetchMock, 1)).toEqual(movies(100, 20).map((t) => t.id));
  });

  it("makes no request when a remount asks for Titles it already has", async () => {
    const fetchMock = stubEnrichmentApi();
    const client = new QueryClient();
    const own = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const page1 = movies(1, 19);
    const bothPages = [...page1, ...movies(100, 20)];
    const first = renderHook(({ titles }) => useTitleEnrichment(titles), {
      wrapper: own,
      initialProps: { titles: page1 },
    });
    await waitFor(() => expect(first.result.current.isLoading).toBe(false));
    first.rerender({ titles: bothPages });
    await waitFor(() => expect(Object.keys(first.result.current.data)).toHaveLength(39));
    first.unmount();

    const second = renderHook(() => useTitleEnrichment(bothPages), { wrapper: own });

    expect(Object.keys(second.result.current.data)).toHaveLength(39);
    expect(second.result.current.isLoading).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
