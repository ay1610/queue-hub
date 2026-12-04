import React from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTitleDetail } from "@/lib/title-detail/hooks";
import { useRegionStore } from "@/lib/stores/region-store";
import type { TitleEnrichment, TitleRef } from "@/lib/title-enrichment/types";

/**
 * The module is tested at its interface: the hook's state, with the network (the `/api/tmdb`
 * proxy and `/api/title-enrichment`) stubbed one level below it.
 */

const providers = {
  link: "https://tmdb.test/us",
  flatrate: [{ provider_id: 8, provider_name: "Netflix", logo_path: "/n.jpg", display_priority: 1 }],
};

const movie = {
  id: 550,
  title: "Fight Club",
  tagline: "Mischief. Mayhem. Soap.",
  overview: "An insomniac and a soap salesman.",
  backdrop_path: "/backdrop.jpg",
  poster_path: "/poster.jpg",
  genres: [{ id: 18, name: "Drama" }],
  "watch/providers": { results: { US: providers, IN: { link: "https://tmdb.test/in" } } },
};

const show = {
  id: 1396,
  name: "Breaking Bad",
  overview: "A chemistry teacher.",
  backdrop_path: null,
  poster_path: "/bb.jpg",
  genres: [{ id: 80, name: "Crime" }],
  "watch/providers": { results: {} },
};

const videos = {
  id: 550,
  results: [
    { id: "a", key: "teaser", name: "Teaser", site: "YouTube", type: "Teaser" },
    { id: "b", key: "vimeo", name: "Trailer on Vimeo", site: "Vimeo", type: "Trailer" },
    { id: "c", key: "yt-trailer", name: "Trailer", site: "YouTube", type: "Trailer" },
  ],
};

const enrichment = (runtimeMinutes: number | null, averageRating: number | null): TitleEnrichment => ({
  imdbId: "tt1",
  runtimeMinutes,
  rating: averageRating === null ? null : { averageRating, numVotes: 1200 },
});

type Reply = Response | Promise<Response>;
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

/** Routes by path, so a test names only what it cares about. Unrouted paths fail the test. */
function stubNetwork(routes: Record<string, () => Reply>) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(String(input), "http://localhost");
    const route = routes[url.pathname];
    if (!route) throw new Error(`unexpected request: ${url.pathname}`);
    return route();
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const movieRoutes = (overrides: Record<string, () => Reply> = {}) => ({
  "/api/tmdb/movie/550": () => json(movie),
  "/api/tmdb/movie/550/videos": () => json(videos),
  "/api/title-enrichment": () => json({ data: { "movie:550": enrichment(139, 8.8) } }),
  ...overrides,
});

const tvRoutes = (overrides: Record<string, () => Reply> = {}) => ({
  "/api/tmdb/tv/1396": () => json(show),
  "/api/tmdb/tv/1396/videos": () => json({ id: 1396, results: [] }),
  "/api/title-enrichment": () => json({ data: { "tv:1396": enrichment(49, 9.5) } }),
  ...overrides,
});

function render(title: TitleRef) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return renderHook(() => useTitleDetail(title), { wrapper });
}

const settled = (result: { current: { status: string } }) =>
  waitFor(() => expect(result.current.status).not.toBe("loading"));

beforeEach(() => useRegionStore.setState({ regionInfo: null }));
afterEach(() => vi.unstubAllGlobals());

describe("useTitleDetail", () => {
  it("returns a ready movie with every field a page shows", async () => {
    stubNetwork(movieRoutes());

    const { result } = render({ id: 550, mediaType: "movie" });

    expect(result.current).toEqual({ status: "loading" });
    await settled(result);
    expect(result.current).toEqual({
      status: "ready",
      detail: {
        id: 550,
        mediaType: "movie",
        title: "Fight Club",
        tagline: "Mischief. Mayhem. Soap.",
        overview: "An insomniac and a soap salesman.",
        backdropPath: "/backdrop.jpg",
        posterPath: "/poster.jpg",
        genres: [{ id: 18, name: "Drama" }],
        trailer: videos.results[2],
        runtime: "2h 19m",
        rating: { averageRating: 8.8, numVotes: 1200 },
        providers,
      },
    });
  });

  it("gives a movie the IMDb rating a TV show gets", async () => {
    stubNetwork(movieRoutes());
    const movieDetail = render({ id: 550, mediaType: "movie" });
    await settled(movieDetail.result);

    stubNetwork(tvRoutes());
    const tvDetail = render({ id: 1396, mediaType: "tv" });
    await settled(tvDetail.result);

    for (const { result } of [movieDetail, tvDetail]) {
      if (result.current.status !== "ready") throw new Error("expected ready");
      expect(result.current.detail.rating?.averageRating).toBeGreaterThan(0);
    }
  });

  it("returns a ready TV show from its name, with no tagline when TMDB has none", async () => {
    stubNetwork(tvRoutes());

    const { result } = render({ id: 1396, mediaType: "tv" });

    await settled(result);
    expect(result.current).toMatchObject({
      status: "ready",
      detail: {
        title: "Breaking Bad",
        tagline: "",
        backdropPath: null,
        runtime: "49m",
        rating: { averageRating: 9.5, numVotes: 1200 },
        trailer: undefined,
        providers: null,
      },
    });
  });

  it("shows N/A and no rating when Queue Hub knows nothing about the Title", async () => {
    stubNetwork(
      movieRoutes({
        "/api/title-enrichment": () => json({ data: { "movie:550": enrichment(null, null) } }),
      })
    );

    const { result } = render({ id: 550, mediaType: "movie" });

    await settled(result);
    expect(result.current).toMatchObject({
      status: "ready",
      detail: { runtime: "N/A", rating: null },
    });
  });

  it("starts the details, videos and enrichment requests together, and nothing else", async () => {
    const fetchMock = stubNetwork(movieRoutes());

    const { result } = render({ id: 550, mediaType: "movie" });

    // Before any reply: all three are already in flight, so none waits on another.
    expect(fetchMock.mock.calls.map(([url]) => new URL(String(url), "http://x").pathname).sort()).toEqual([
      "/api/title-enrichment",
      "/api/tmdb/movie/550",
      "/api/tmdb/movie/550/videos",
    ]);
    await settled(result);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("stays loading until the slowest query answers", async () => {
    let releaseVideos!: () => void;
    const slowVideos = new Promise<Response>((resolve) => {
      releaseVideos = () => resolve(json(videos));
    });
    stubNetwork(movieRoutes({ "/api/tmdb/movie/550/videos": () => slowVideos }));

    const { result } = render({ id: 550, mediaType: "movie" });

    await waitFor(() => expect(result.current.status).toBe("loading"));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(result.current).toEqual({ status: "loading" });
    await act(async () => releaseVideos());
    await waitFor(() => expect(result.current.status).toBe("ready"));
  });

  it.each([
    ["movie", movieRoutes, 550],
    ["tv", tvRoutes, 1396],
  ] as const)("fails a %s page when enrichment fails", async (mediaType, routes, id) => {
    stubNetwork(
      routes({
        "/api/title-enrichment": () =>
          json({ error: "Enrichment is down", code: "INVALID_TITLES" }, 400),
      })
    );

    const { result } = render({ id, mediaType });

    await settled(result);
    expect(result.current).toEqual({ status: "error", message: "Enrichment is down" });
  });

  it("fails when the videos or the details request fails", async () => {
    stubNetwork(movieRoutes({ "/api/tmdb/movie/550/videos": () => json({}, 500) }));
    const videosFailed = render({ id: 550, mediaType: "movie" });
    await settled(videosFailed.result);
    expect(videosFailed.result.current).toMatchObject({
      status: "error",
      message: "Failed to fetch movie videos",
    });

    stubNetwork(movieRoutes({ "/api/tmdb/movie/550": () => json({}, 500) }));
    const detailsFailed = render({ id: 550, mediaType: "movie" });
    await settled(detailsFailed.result);
    expect(detailsFailed.result.current).toMatchObject({
      status: "error",
      message: "Failed to fetch movie details",
    });
  });

  it.each([
    ["movie", "/api/tmdb/movie/999999999"],
    ["tv", "/api/tmdb/tv/999999999"],
  ] as const)("returns not-found for a %s id TMDB does not know", async (mediaType, path) => {
    stubNetwork({
      [path]: () => json({ status_message: "not found" }, 404),
      [`${path}/videos`]: () => json({ status_message: "not found" }, 404),
      "/api/title-enrichment": () => json({ data: { [`${mediaType}:999999999`]: enrichment(null, null) } }),
    });

    const { result } = render({ id: 999999999, mediaType });

    await settled(result);
    expect(result.current).toEqual({ status: "not-found" });
  });

  it.each([NaN, 0, -3, 1.5])("returns not-found for id %s without any request", (id) => {
    const fetchMock = stubNetwork({});

    const { result } = render({ id, mediaType: "movie" });

    expect(result.current).toEqual({ status: "not-found" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("picks the providers of the selected region without another request", async () => {
    const fetchMock = stubNetwork(movieRoutes());
    const { result } = render({ id: 550, mediaType: "movie" });
    await settled(result);
    const requests = fetchMock.mock.calls.length;

    act(() =>
      useRegionStore.setState({
        regionInfo: { iso_3166_1: "IN", english_name: "India", native_name: "India" },
      })
    );

    expect(result.current).toMatchObject({
      status: "ready",
      detail: { providers: { link: "https://tmdb.test/in" } },
    });
    expect(fetchMock).toHaveBeenCalledTimes(requests);
  });
});
