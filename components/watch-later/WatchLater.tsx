"use client";
import React from "react";
import { useWatchLaterList } from "@/lib/watch-later-hooks";
import type { WatchLaterMediaType } from "@/lib/types/watch-later";
import { useWatchLaterMediaInfo } from "@/lib/media-details-hooks";
import { useRecommendations } from "@/lib/hooks/useRecommendations";
import { WatchLaterList } from "./WatchLaterList";
import { RecommendationsList } from "./RecommendationsList";
import styles from "./watch-list.module.css";

/** The user's rail: saved Titles taped in order, then the Recommendations sent to them. */
export default function WatchLater() {
  const {
    data: watchLaterData,
    error: watchLaterError,
    isLoading: isWatchLaterLoading,
  } = useWatchLaterList();
  const watchLaterDetails = useWatchLaterMediaInfo(watchLaterData?.data || []);

  const {
    data: recommendationsData,
    isLoading: isRecommendationsLoading,
    error: recommendationsError,
  } = useRecommendations();
  const recommendations = recommendationsData?.recommendations || [];
  const recommendationsDetails = useWatchLaterMediaInfo(
    recommendations.map((rec) => ({
      mediaType: rec.mediaType as WatchLaterMediaType,
      mediaId: rec.mediaId,
    }))
  );

  return (
    <main className={styles.page}>
      <header className={styles.head}>
        <h1 className={styles.heading}>Watch List</h1>
        {watchLaterData && (
          <span className={styles.count}>
            {watchLaterData.data.length} {watchLaterData.data.length === 1 ? "Title" : "Titles"}
          </span>
        )}
      </header>
      <WatchLaterList
        isLoading={isWatchLaterLoading}
        error={watchLaterError}
        data={watchLaterData?.data}
        details={watchLaterDetails}
      />

      <section className={styles.section} aria-labelledby="recommendations-heading">
        <div className={styles.head}>
          <h2 id="recommendations-heading" className={styles.heading}>
            Recommendations
          </h2>
          {!isRecommendationsLoading && !recommendationsError && (
            <span className={styles.count}>{recommendations.length} received</span>
          )}
        </div>
        <RecommendationsList
          isLoading={isRecommendationsLoading}
          error={recommendationsError}
          recommendations={recommendations}
          details={recommendationsDetails}
        />
      </section>
    </main>
  );
}
