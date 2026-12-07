"use client";

import Image from "next/image";
import poster from "../title-card/poster.module.css";
import styles from "./detail.module.css";
import { useIsInWatchLater } from "@/lib/watch-later-hooks";
import type { TitleRef } from "@/lib/title-enrichment/types";

interface MediaPosterProps extends TitleRef {
  path: string | null;
  alt: string;
}

/** The poster frame, with the tape band laid on it when the Title is on the Member's list. */
export function MediaPoster({ id, mediaType, path, alt }: MediaPosterProps) {
  const inWatchList = useIsInWatchLater(id, mediaType);
  if (!path) return null;

  return (
    <div className={styles.posterCell}>
      <div className={poster.frame}>
        {inWatchList && <span className={poster.tape}>On your list</span>}
        <div className={poster.window}>
          <Image
            src={`https://image.tmdb.org/t/p/w500${path}`}
            alt={alt}
            fill
            sizes="(min-width: 48rem) 14rem, 46vw"
            priority
          />
        </div>
      </div>
    </div>
  );
}
