/**
 * The one TMDB adapter. It owns auth (via the transport), error mapping with
 * HTTP status, response shapes and query keys, for both movies and TV shows.
 *
 *   tmdb.movie.details(550)
 *   tmdb.tv.trending(2)
 *   tmdb[mediaType].videos(id)
 *
 * It runs on the server and in the browser. The browser reaches TMDB through the
 * `/api/tmdb` proxy, so the TMDB key never leaves the server.
 */

import { tmdbFetcher } from "./transport";
import { validateMediaId, validatePageNumber, withTMDBErrorHandling } from "./error-handling";
import type { MediaType } from "./error-handling";
import type {
  TMDBMovie,
  TMDBTVShow,
  TMDBMovieExternalIds,
  TMDBTVExternalIds,
  TMDBGenresResponse,
  TMDBSearchResponse,
  TMDBVideosResponse,
  WatchProvidersResponse,
  TMDBRegionsResponse,
  DetailedMediaSearchResult,
} from "@/lib/types/tmdb";

export type { MediaType };

/** What each media type's endpoints return. */
interface MediaShapes {
  movie: { item: TMDBMovie; externalIds: TMDBMovieExternalIds };
  tv: { item: TMDBTVShow; externalIds: TMDBTVExternalIds };
}

export interface MediaAdapter<T extends MediaType> {
  /** Trending this week, one page at a time. */
  trending(page?: number): Promise<TMDBSearchResponse<MediaShapes[T]["item"]>>;
  /** Full details. `appendToResponse` is a comma-separated list such as "videos,watch/providers". */
  details(id: number, appendToResponse?: string): Promise<MediaShapes[T]["item"]>;
  videos(id: number): Promise<TMDBVideosResponse>;
  externalIds(id: number): Promise<MediaShapes[T]["externalIds"]>;
  watchProviders(id: number): Promise<WatchProvidersResponse>;
  genres(): Promise<TMDBGenresResponse>;
}

function mediaAdapter<T extends MediaType>(mediaType: T): MediaAdapter<T> {
  const label = mediaType === "movie" ? "movies" : "TV shows";
  const singular = mediaType === "movie" ? "movie" : "TV show";

  const get = <R>(operation: string, context: Record<string, unknown>, endpoint: string) =>
    withTMDBErrorHandling(mediaType, operation, { ...context, mediaType, endpoint }, () =>
      tmdbFetcher<R>(endpoint)
    );

  const getById = async <R>(operation: string, id: number, suffix = "") => {
    validateMediaId(mediaType, id);
    return get<R>(`fetch ${singular} ${operation}`, { id }, `/${mediaType}/${id}${suffix}`);
  };

  return {
    async trending(page = 1) {
      validatePageNumber(page);
      return get(
        `fetch trending ${label}`,
        { page },
        `/trending/${mediaType}/week?page=${page}&include_adult=false`
      );
    },
    async details(id, appendToResponse) {
      validateMediaId(mediaType, id);
      const endpoint = appendToResponse
        ? `/${mediaType}/${id}?append_to_response=${appendToResponse}`
        : `/${mediaType}/${id}`;
      return get(`fetch ${singular} details`, { id, appendToResponse }, endpoint);
    },
    videos: async (id) => getById("videos", id, "/videos"),
    externalIds: async (id) => getById("external IDs", id, "/external_ids"),
    watchProviders: async (id) => getById("watch providers", id, "/watch/providers"),
    genres: () => get(`fetch ${singular} genres`, {}, `/genre/${mediaType}/list`),
  };
}

export const tmdb = {
  movie: mediaAdapter("movie"),
  tv: mediaAdapter("tv"),

  /** Multi search across movies and TV shows. */
  search(query: string, page = 1): Promise<DetailedMediaSearchResult> {
    return tmdbFetcher(
      `/search/multi?query=${encodeURIComponent(query)}&page=${page}&include_adult=false`
    );
  },

  /** Countries that have watch provider (streaming) data. */
  watchProviderRegions(): Promise<TMDBRegionsResponse> {
    return tmdbFetcher("/watch/providers/regions");
  },
};

/**
 * React Query keys for everything the adapter fetches. Server prefetch and client
 * hooks both read from here so the cache keys always match.
 */
export const tmdbKeys = {
  all: ["tmdb"] as const,
  trendingInfinite: (mediaType: MediaType) =>
    [...tmdbKeys.all, mediaType, "trending", "infinite"] as const,
  genres: (mediaType: MediaType) => [...tmdbKeys.all, mediaType, "genres"] as const,
  videos: (mediaType: MediaType, id: number) => [...tmdbKeys.all, mediaType, "videos", id] as const,
  externalIds: (mediaType: MediaType, id: number) =>
    [...tmdbKeys.all, mediaType, "external-ids", id] as const,
  watchProviders: (mediaType: MediaType, id: number, region: string) =>
    [...tmdbKeys.all, mediaType, "watch-providers", id, region] as const,
  search: (query: string, page: number) => [...tmdbKeys.all, "search", query, page] as const,
  regions: () => [...tmdbKeys.all, "watch-provider-regions"] as const,
};
