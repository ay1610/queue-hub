import React, { useMemo } from "react";
import { TitleCard } from "@/components/title-card/TitleCard";
import type { MediaDetails } from "@/lib/types/tmdb";
import type { WatchLaterMediaType } from "@/lib/types/watch-later";
import { useTitleEnrichment } from "@/lib/title-enrichment/hooks";
import { titleKey, type TitleRef } from "@/lib/title-enrichment/types";

const isCardType = (mediaType: string): mediaType is WatchLaterMediaType =>
  mediaType === "movie" || mediaType === "tv";

export interface RecommendationsListProps {
  isLoading: boolean;
  error: unknown;
  recommendations: Array<{
    id: string | number;
    mediaId: number;
    mediaType: string;
    fromUserId?: string;
    fromUsername?: string | null;
    message?: string | null;
    fromUserImage?: string | null;
  }>;
  details: Array<{ data?: MediaDetails } | undefined>;
}

export const RecommendationsList: React.FC<RecommendationsListProps> = ({
  isLoading,
  error,
  recommendations,
  details,
}) => {
  const titles: TitleRef[] = useMemo(
    () =>
      (recommendations ?? []).flatMap((rec) =>
        isCardType(rec.mediaType) ? [{ id: rec.mediaId, mediaType: rec.mediaType }] : []
      ),
    [recommendations]
  );
  const { data: enrichment } = useTitleEnrichment(titles);

  if (isLoading) {
    // Match WatchLaterList skeleton (small card: overlays + single action)
    return (
      <div className="grid grid-cols-2 md:[grid-template-columns:repeat(auto-fit,minmax(208px,1fr))] gap-4 justify-center mb-10 pb-4 overflow-visible">
        {Array.from({ length: 6 }).map((_, idx) => (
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
  if (error) return <p>Error loading recommendations</p>;
  if (!recommendations || recommendations.length === 0) return <p>No recommendations received.</p>;
  return (
    <>
      <p>Found {recommendations.length} recommendations</p>
      <div className="grid grid-cols-2 md:[grid-template-columns:repeat(auto-fit,minmax(208px,1fr))] gap-4 justify-center mb-10 pb-4 overflow-visible">
        {details.map((detailsObj, index) => {
          const rec = recommendations[index];
          if (!detailsObj?.data || !rec || !isCardType(rec.mediaType)) return null;
          return (
            <div key={rec.id}>
              <TitleCard
                title={detailsObj.data}
                mediaType={rec.mediaType}
                variant="compact"
                enrichment={enrichment[titleKey({ id: rec.mediaId, mediaType: rec.mediaType })]}
                recommendation={{
                  fromUsername: rec.fromUsername ?? "Unknown",
                  fromUserImage: rec.fromUserImage,
                  message: rec.message,
                }}
              />
            </div>
          );
        })}
      </div>
    </>
  );
};
