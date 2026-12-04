import { infiniteQueryOptions } from "@tanstack/react-query";
import { tmdb, tmdbKeys } from "./adapter";
import type { MediaType } from "./adapter";
import { DEFAULT_CACHE } from "@/lib/cache-config";
import type { TMDBMovie, TMDBSearchResponse, TMDBTVShow } from "@/lib/types/tmdb";

export type TrendingPage<T extends MediaType> = TMDBSearchResponse<
  T extends "movie" ? TMDBMovie : TMDBTVShow
>;

/**
 * The one definition of the trending feed's key and paging. The server page
 * prefetches with it and `useInfiniteTrending` reads with it, so the hydrated
 * cache always matches. No "use client", so server code can import it.
 */
export function trendingInfiniteOptions<T extends MediaType>(mediaType: T) {
  return infiniteQueryOptions({
    queryKey: tmdbKeys.trendingInfinite(mediaType),
    queryFn: async ({ pageParam }) =>
      (await tmdb[mediaType].trending(pageParam)) as TrendingPage<T>,
    initialPageParam: 1,
    getNextPageParam: (lastPage: TrendingPage<T>) =>
      lastPage.page < lastPage.total_pages ? lastPage.page + 1 : undefined,
    ...DEFAULT_CACHE,
  });
}
