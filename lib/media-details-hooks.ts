import { queryOptions, useQueries, useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { getMovieDetails } from "./tmdb/movie/client";
import { getTVShowDetails } from "./tmdb/tv/client";
import { WatchLaterItem, WatchLaterMediaType } from "./types/watch-later";
import { MediaDetails } from "./tmdb/types";
import { MEDIA_DETAILS_CACHE } from "./cache-config";

// Query key factory for media details
export const mediaDetailsKeys = {
  all: ["media-details"] as const,
  detail: (id: number, type: WatchLaterMediaType) => [...mediaDetailsKeys.all, type, id] as const,
};

/**
 * The one query for a title's details. It owns the cache key, the fetch and the
 * derived shape, so every caller (detail pages, watch list, hover prefetch)
 * writes and reads the same cache entry.
 */
export function mediaDetailsQuery(mediaId: number, mediaType: WatchLaterMediaType) {
  return queryOptions({
    queryKey: mediaDetailsKeys.detail(mediaId, mediaType),
    queryFn: async (): Promise<MediaDetails> => {
      if (mediaId === -1) {
        return Promise.reject({
          name: "InvalidMediaIdError",
          message: "Invalid mediaId provided to mediaDetailsQuery.",
          mediaId,
        });
      }

      if (mediaType === "movie") {
        const movieDetails = await getMovieDetails(mediaId, "watch/providers");
        return { ...movieDetails, type: "movie" };
      }
      const tvDetails = await getTVShowDetails(mediaId, "watch/providers");
      return { ...tvDetails, type: "tv" };
    },
    enabled: mediaId !== -1,
    ...MEDIA_DETAILS_CACHE,
  });
}

/**
 * Fetches detailed media information, including watch providers, for a given mediaId and type.
 *
 * @template TData - The type of data returned (default: MediaDetails).
 * @param mediaId - The ID of the media item to fetch.
 * @param mediaType - The type of media ("movie" or "tv").
 * @param options - Optional query options for react-query.
 * @returns A react-query useQuery result containing media details.
 */
export function useMediaDetails<TData = MediaDetails>(
  mediaId: number,
  mediaType: WatchLaterMediaType,
  options?: Partial<UseQueryOptions<MediaDetails, Error, TData>>
) {
  // `select` is only ever supplied by `options`, so the base options are safe to retype as TData.
  const base = mediaDetailsQuery(mediaId, mediaType) as unknown as UseQueryOptions<
    MediaDetails,
    Error,
    TData
  >;
  return useQuery({ ...base, ...options });
}

/**
 * Fetches detailed information for an array of watch later items (movies or TV shows).
 * Returns an array of react-query useQuery results for each item.
 *
 * @param items - Array of watch later items to fetch details for.
 * @returns Array of query results containing media details for each item.
 */
export function useWatchLaterMediaInfo(items: WatchLaterItem[]) {
  return useQueries({
    queries: items.map((item) => mediaDetailsQuery(item.mediaId, item.mediaType)),
  });
}
