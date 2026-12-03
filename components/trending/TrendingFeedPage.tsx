import { HydrationBoundary, QueryClient, dehydrate } from "@tanstack/react-query";

import type { MediaType } from "@/lib/tmdb/adapter";
import { trendingInfiniteOptions } from "@/lib/tmdb/trending";

import { TrendingFeed } from "./TrendingFeed";

/**
 * Server component: prefetches the first page of the trending feed with the same
 * options the client hook uses, then hands the cache to `TrendingFeed`.
 */
export async function TrendingFeedPage({ mediaType }: { mediaType: MediaType }) {
  const queryClient = new QueryClient();
  await queryClient.prefetchInfiniteQuery(trendingInfiniteOptions(mediaType));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <TrendingFeed mediaType={mediaType} />
    </HydrationBoundary>
  );
}
