"use client";

import React, { useMemo } from "react";
import { TitleCard } from "../title-card/TitleCard";
import type { MediaDetails } from "@/lib/types/tmdb";
import type { WatchLaterItem } from "@/lib/types/watch-later";
import { useTitleEnrichment } from "@/lib/title-enrichment/hooks";
import { titleKey, type TitleRef } from "@/lib/title-enrichment/types";

export interface WatchLaterListProps {
  isLoading: boolean;
  error: unknown;
  data: WatchLaterItem[] | undefined;
  details: Array<{ data?: MediaDetails } | undefined>;
}

export const WatchLaterList: React.FC<WatchLaterListProps> = ({
  isLoading,
  error,
  data,
  details,
}) => {
  const titles: TitleRef[] = useMemo(
    () => (data ?? []).map((item) => ({ id: item.mediaId, mediaType: item.mediaType })),
    [data]
  );
  const { data: enrichment } = useTitleEnrichment(titles);

  if (isLoading) {
    // Show 8 skeleton cards for loading state
    return (
      <div className="grid grid-cols-2 md:[grid-template-columns:repeat(auto-fit,minmax(208px,1fr))] gap-4 justify-center">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="animate-pulse p-1 w-full max-w-[208px] h-[500px] mx-auto">
            <div className="relative w-full aspect-[2/3] mb-2">
              <div className="absolute left-1 top-1 h-8 w-8 rounded-full bg-gray-300/80 dark:bg-zinc-700/80" />
              <div className="absolute right-1 top-1 h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-gray-300/70 dark:bg-zinc-700/70 border border-white/20" />
              <div className="w-full h-full rounded-lg bg-gray-200 dark:bg-zinc-800" />
            </div>
            <div className="h-3 bg-gray-300 dark:bg-zinc-700 rounded mb-1 w-full" />
            <div className="h-2.5 bg-gray-200 dark:bg-zinc-800 rounded mb-2 w-2/3" />
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-200 dark:bg-zinc-800 h-5 w-16 mb-2" />
            <div className="flex items-center justify-center mt-2">
              <div className="h-8 w-8 rounded-md bg-gray-200 dark:bg-zinc-800" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (error) return <p>Error loading watch list</p>;
  if (!data || data.length === 0) return <p>Your watch list is empty</p>;

  return (
    <>
      <p>Found {data.length} items in your watch list</p>
      <div className="grid grid-cols-2 md:[grid-template-columns:repeat(auto-fit,minmax(208px,1fr))] gap-4 justify-center">
        {data.map((item, index) => {
          const detailsObj = details[index];
          if (!detailsObj?.data) return null;
          return (
            <div key={`${item.mediaType}-${item.mediaId}`}>
              <TitleCard
                title={detailsObj.data}
                mediaType={item.mediaType}
                variant="compact"
                enrichment={enrichment[titleKey({ id: item.mediaId, mediaType: item.mediaType })]}
              />
            </div>
          );
        })}
      </div>
    </>
  );
};
