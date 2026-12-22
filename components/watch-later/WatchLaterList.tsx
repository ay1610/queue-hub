"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { TitleCard } from "../title-card/TitleCard";
import type { MediaDetails } from "@/lib/types/tmdb";
import type { WatchLaterItem } from "@/lib/types/watch-later";
import { useTitleEnrichment } from "@/lib/title-enrichment/hooks";
import { titleKey, type TitleRef } from "@/lib/title-enrichment/types";
import { cn } from "@/lib/utils";
import poster from "../title-card/poster.module.css";
import { GhostFrame } from "@/components/ghost/Ghost";
import styles from "./watch-list.module.css";

export interface WatchLaterListProps {
  isLoading: boolean;
  error: unknown;
  data: WatchLaterItem[] | undefined;
  details: Array<{ data?: MediaDetails } | undefined>;
}

/** The saved Titles on a rail, newest first, each numbered on the edge. */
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
    return (
      <div className={styles.rail} aria-busy="true">
        <ul className={styles.strip} aria-label="Loading watch list">
          {Array.from({ length: 8 }).map((_, idx) => (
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
      <div className={styles.rail}>
        <p className={styles.message}>Your watch list did not load. Reload the page to try again.</p>
      </div>
    );
  }
  if (!data || data.length === 0) {
    return (
      <div className={styles.rail}>
        <p className={styles.message}>
          Your watch list is empty. Add a Title from{" "}
          <Link href="/home" className={styles.link}>
            Home
          </Link>{" "}
          and it is taped here.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.rail}>
      <ul className={styles.strip}>
        {data.map((item, index) => {
          const detailsObj = details[index];
          if (!detailsObj?.data) return null;
          return (
            <li key={`${item.mediaType}-${item.mediaId}`} className={styles.cell}>
              <span className={cn(poster.edgePrint, styles.position)} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <TitleCard
                title={detailsObj.data}
                mediaType={item.mediaType}
                enrichment={enrichment[titleKey({ id: item.mediaId, mediaType: item.mediaType })]}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
};
