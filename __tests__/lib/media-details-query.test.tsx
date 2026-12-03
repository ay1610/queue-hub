import React from "react";
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getMovieDetails, getTVShowDetails } = vi.hoisted(() => ({
  getMovieDetails: vi.fn(),
  getTVShowDetails: vi.fn(),
}));

vi.mock("@/lib/tmdb/adapter", () => ({
  tmdb: { movie: { details: getMovieDetails }, tv: { details: getTVShowDetails } },
}));

import { mediaDetailsKeys, useMediaDetails } from "@/lib/media-details-hooks";
import { PrefetchMediaDetailsOnHover } from "@/components/media-card/PrefetchMediaDetailsOnHover";

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

describe("media details query", () => {
  beforeEach(() => {
    getMovieDetails.mockResolvedValue({
      id: 603,
      title: "The Matrix",
      overview: "o",
      watchProviders: { results: {} },
    });
    getTVShowDetails.mockResolvedValue({ id: 1396, name: "Breaking Bad", overview: "o" });
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  it("hover prefetch warms the entry the details hook reads, without a second fetch", async () => {
    vi.useFakeTimers();
    const { queryClient, wrapper } = setup();
    render(
      <PrefetchMediaDetailsOnHover mediaId={603} mediaType="movie" prefetchDelay={10}>
        <span>card</span>
      </PrefetchMediaDetailsOnHover>,
      { wrapper }
    );

    fireEvent.mouseEnter(screen.getByText("card"));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20);
    });
    vi.useRealTimers();

    const warmed = queryClient.getQueryData(mediaDetailsKeys.detail(603, "movie"));
    expect(warmed).toMatchObject({ id: 603, type: "movie" });
    expect(getMovieDetails).toHaveBeenCalledTimes(1);
    expect(getMovieDetails).toHaveBeenCalledWith(603, "watch/providers");

    const { result } = renderHook(() => useMediaDetails(603, "movie"), { wrapper });

    expect(result.current.data).toBe(warmed);
    expect(getMovieDetails).toHaveBeenCalledTimes(1);
    expect(queryClient.getQueryCache().findAll({ queryKey: ["media-details"] })).toHaveLength(1);
  });

  it("caches the same shape whether the hook or the hover prefetch fills the entry", async () => {
    const hook = setup();
    const { result } = renderHook(() => useMediaDetails(1396, "tv"), { wrapper: hook.wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    vi.useFakeTimers();
    const hover = setup();
    render(
      <PrefetchMediaDetailsOnHover mediaId={1396} mediaType="tv" prefetchDelay={10}>
        <span>card</span>
      </PrefetchMediaDetailsOnHover>,
      { wrapper: hover.wrapper }
    );
    fireEvent.mouseEnter(screen.getByText("card"));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20);
    });

    const key = mediaDetailsKeys.detail(1396, "tv");
    expect(hover.queryClient.getQueryData(key)).toEqual(hook.queryClient.getQueryData(key));
    expect(hover.queryClient.getQueryData(key)).toEqual({
      id: 1396,
      name: "Breaking Bad",
      overview: "o",
      type: "tv",
    });
    expect(getTVShowDetails).toHaveBeenCalledWith(1396, "watch/providers");
  });
});
