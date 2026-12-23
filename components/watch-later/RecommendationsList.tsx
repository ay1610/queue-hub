import React, { useMemo } from "react";
import { TitleCard } from "@/components/title-card/TitleCard";
import type { MediaDetails } from "@/lib/types/tmdb";
import type { WatchLaterMediaType } from "@/lib/types/watch-later";
import { useTitleEnrichment } from "@/lib/title-enrichment/hooks";
import { titleKey, type TitleRef } from "@/lib/title-enrichment/types";
import { GhostFrame } from "@/components/ghost/Ghost";
import styles from "./watch-list.module.css";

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

/** Received Recommendations on a rail, each with the sender's note under the frame. */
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
    return (
      <div className={styles.rail} aria-busy="true">
        <ul className={styles.strip} aria-label="Loading Recommendations">
          {Array.from({ length: 4 }).map((_, idx) => (
            <li key={idx}>
              <GhostFrame pulse />
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (error) {
    return (
      <p className={`${styles.message} ${styles.messageGround}`}>
        Recommendations did not load. Reload the page to try again.
      </p>
    );
  }
  if (!recommendations || recommendations.length === 0) {
    return (
      <p className={`${styles.message} ${styles.messageGround}`}>
        No Recommendations received. When someone sends you a Title, it lands here with their note.
      </p>
    );
  }
  return (
    <div className={styles.rail}>
      <ul className={styles.strip}>
        {details.map((detailsObj, index) => {
          const rec = recommendations[index];
          if (!detailsObj?.data || !rec || !isCardType(rec.mediaType)) return null;
          return (
            <li key={rec.id} className={styles.cell}>
              <TitleCard
                title={detailsObj.data}
                mediaType={rec.mediaType}
                enrichment={enrichment[titleKey({ id: rec.mediaId, mediaType: rec.mediaType })]}
                recommendation={{
                  fromUsername: rec.fromUsername ?? "Unknown",
                  fromUserImage: rec.fromUserImage,
                  message: rec.message,
                }}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
};
