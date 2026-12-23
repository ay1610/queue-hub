"use client";

import { MediaProjection } from "./media-detail/MediaProjection";
import { useTitleDetail } from "@/lib/title-detail/hooks";
import type { TitleRef } from "@/lib/title-enrichment/types";
import { MediaDetailSkeleton } from "./media-detail/MediaDetailSkeleton";
import { MediaLayout } from "./media-detail/MediaLayout";
import { MediaPoster } from "./media-detail/MediaPoster";
import { MediaContent } from "./media-detail/MediaContent";
import styles from "./media-detail/detail.module.css";
import { MediaWhereToWatch } from "./media-where-to-watch/MediaWhereToWatch";

const NOT_FOUND_TEXT = {
  movie: "Movie not found.",
  tv: "TV show not found.",
} as const;

/**
 * The detail page for one movie or TV show. It asks the Title detail module for the Title
 * and renders its one state: loading, not found, error, or the Title.
 */
export function MediaDetailPage({ id, mediaType }: TitleRef) {
  const state = useTitleDetail({ id, mediaType });

  switch (state.status) {
    case "loading":
      return <MediaDetailSkeleton mediaType={mediaType} />;
    case "not-found":
      return <div className={styles.status}>{NOT_FOUND_TEXT[mediaType]}</div>;
    case "error":
      return <div className={`${styles.status} text-bench-error`}>Error: {state.message}</div>;
  }

  const { detail } = state;
  return (
    <>
      <MediaLayout
        backdrop={
          detail.backdropPath && (
            <MediaProjection
              src={`https://image.tmdb.org/t/p/original${detail.backdropPath}`}
              alt={`Still from ${detail.title}`}
            />
          )
        }
      >
        <MediaPoster id={detail.id} mediaType={detail.mediaType} path={detail.posterPath} alt={detail.title} />
        <MediaContent detail={detail} />
      </MediaLayout>

      <section className={styles.where} aria-labelledby="where-to-watch">
        <h2 id="where-to-watch" className={styles.whereHead}>
          Where to watch
        </h2>
        <MediaWhereToWatch providers={detail.providers} />
      </section>
    </>
  );
}
