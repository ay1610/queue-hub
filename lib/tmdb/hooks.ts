"use client";

import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { tmdb, tmdbKeys } from "./adapter";
import type { MediaType } from "./adapter";
import { useRegionStore } from "@/lib/stores/region-store";
import { DEFAULT_CACHE, TMDB_CACHE, MEDIA_DETAILS_CACHE } from "@/lib/cache-config";
import type {
  TMDBGenresResponse,
  TMDBVideosResponse,
  TMDBMovieExternalIds,
  TMDBTVExternalIds,
  TMDBSearchResponse,
  TMDBMovie,
  TMDBTVShow,
  WatchProviderOptions,
  DetailedMediaSearchResult,
  TMDBRegionsResponse,
} from "@/lib/types/tmdb";

type TrendingPage<T extends MediaType> = TMDBSearchResponse<
  T extends "movie" ? TMDBMovie : TMDBTVShow
>;
type ExternalIds<T extends MediaType> = T extends "movie"
  ? TMDBMovieExternalIds
  : TMDBTVExternalIds;

/**
 * Infinite query for trending titles (for infinite scroll UI).
 */
export function useInfiniteTrending<T extends MediaType>(mediaType: T) {
  return useInfiniteQuery<TrendingPage<T>, Error>({
    queryKey: tmdbKeys.trendingInfinite(mediaType),
    queryFn: async ({ pageParam = 1 }) =>
      (await tmdb[mediaType].trending(Number(pageParam))) as TrendingPage<T>,
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.total_pages ? lastPage.page + 1 : undefined,
    ...DEFAULT_CACHE,
  });
}

/**
 * The complete list of genres for a media type.
 */
export function useGenres(mediaType: MediaType) {
  return useQuery<TMDBGenresResponse, Error>({
    queryKey: tmdbKeys.genres(mediaType),
    queryFn: () => tmdb[mediaType].genres(),
    ...TMDB_CACHE.VERY_LONG,
  });
}

/**
 * Trailers and promotional videos for a title.
 */
export function useVideos(mediaType: MediaType, id: number) {
  return useQuery<TMDBVideosResponse, Error>({
    queryKey: tmdbKeys.videos(mediaType, id),
    queryFn: () => tmdb[mediaType].videos(id),
    enabled: !!id,
    ...MEDIA_DETAILS_CACHE,
  });
}

/**
 * IDs for a title on other services (IMDb, TVDb, ...).
 */
export function useExternalIds<T extends MediaType>(mediaType: T, id: number) {
  return useQuery<ExternalIds<T>, Error>({
    queryKey: tmdbKeys.externalIds(mediaType, id),
    queryFn: async () => (await tmdb[mediaType].externalIds(id)) as ExternalIds<T>,
    enabled: !!id,
    ...TMDB_CACHE.VERY_LONG,
  });
}

/**
 * Where to watch a title in the region selected in the region store.
 * Resolves to null when the title has no providers there.
 */
export function useWatchProviders(mediaType: MediaType, id: number) {
  const { getRegionCode } = useRegionStore();
  const regionCode = getRegionCode();

  return useQuery<WatchProviderOptions | null, Error>({
    queryKey: tmdbKeys.watchProviders(mediaType, id, regionCode),
    queryFn: async () => {
      const response = await tmdb[mediaType].watchProviders(id);
      return response.results[regionCode] || null;
    },
    ...TMDB_CACHE.MEDIUM,
  });
}

/**
 * Multi search across movies and TV shows. Disabled until the query has 2+ characters.
 */
export function useMediaSearch(query: string, page = 1) {
  return useQuery<DetailedMediaSearchResult, Error>({
    queryKey: tmdbKeys.search(query, page),
    queryFn: () => tmdb.search(query, page),
    ...DEFAULT_CACHE,
    enabled: query.length > 1,
  });
}

/**
 * Countries that have watch provider (streaming) data, sorted by English name.
 */
export function useWatchProviderRegions() {
  return useQuery<TMDBRegionsResponse, Error>({
    queryKey: tmdbKeys.regions(),
    queryFn: () => tmdb.watchProviderRegions(),
    select: (data) => ({
      ...data,
      results: [...data.results].sort((a, b) => a.english_name.localeCompare(b.english_name)),
    }),
    // Regions change very infrequently, so we can cache them for a long time
    ...TMDB_CACHE.VERY_LONG,
  });
}
