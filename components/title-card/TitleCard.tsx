"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { RatingMark, ratingColour } from "../rating-mark/RatingMark";
import { WatchLaterButton } from "../watch-later/WatchLaterButton";
import { RecommendFeature } from "../recommend/RecommendFeature";
import { PrefetchMediaDetailsOnHover } from "./PrefetchMediaDetailsOnHover";
import { useGenres } from "@/lib/tmdb/hooks";
import type { MediaType } from "@/lib/tmdb/adapter";
import {
  getFormattedRuntimeWithBadge,
  getMediaGenre,
  getMediaTitle,
  tmdbImageUrl,
} from "@/lib/media-utils";
import { useIsInWatchLater } from "@/lib/watch-later-hooks";
import type { TitleEnrichment } from "@/lib/title-enrichment/types";
import styles from "./poster.module.css";

/** The TMDB fields a card shows. Both movies and TV shows, from a list or from details, fit. */
export interface CardTitle {
  id: number;
  poster_path?: string | null;
  vote_average?: number;
  title?: string;
  name?: string;
  genres?: { id: number; name: string }[];
  genre_ids?: number[];
}

/** What a Member can do from a card. */
export type TitleCardAction = "watch-later" | "recommend";

const ALL_ACTIONS: readonly TitleCardAction[] = ["watch-later", "recommend"];

/** A Recommendation the card is showing: who sent it and what they said. */
export interface CardRecommendation {
  fromUsername?: string | null;
  fromUserImage?: string | null;
  message?: string | null;
}

export interface TitleCardProps {
  title: CardTitle;
  mediaType: MediaType;
  /** Runtime and IMDb rating. The card shows the TMDB rating until it arrives. */
  enrichment?: TitleEnrichment;
  /** Which buttons the card offers. Watch-later membership comes from the watch-list module. */
  actions?: readonly TitleCardAction[];
  recommendation?: CardRecommendation;
}

/** The rating a card shows. IMDb's when enrichment has it, otherwise TMDB's. */
function shownRating(title: CardTitle, enrichment?: TitleEnrichment) {
  const imdb = enrichment?.rating;
  return {
    value: imdb?.averageRating ?? title.vote_average ?? 0,
    source: imdb ? ("IMDb" as const) : ("TMDb" as const),
  };
}

/** Action buttons are square, 44px, and sit outside the poster link. */
const ACTION_BUTTON = "size-11 sm:size-11 shrink-0 rounded-none p-0 shadow-none";

/**
 * One poster frame for every screen: a punched window, the rating printed on the edge,
 * the title below, a tape band when the Title is on the watch list, and the note when
 * the card shows a Recommendation.
 */
export function TitleCard({
  title,
  mediaType,
  enrichment,
  actions = ALL_ACTIONS,
  recommendation,
}: TitleCardProps) {
  const name = getMediaTitle(title);
  const { data: genreList } = useGenres(mediaType);
  const genre = getMediaGenre(title, genreList);
  const rating = shownRating(title, enrichment);
  const inWatchList = useIsInWatchLater(title.id, mediaType);
  const canWatchLater = actions.includes("watch-later");
  const canRecommend = actions.includes("recommend");
  const href = `/${mediaType}/${title.id}`;
  const { formatted: runtime } = getFormattedRuntimeWithBadge(
    enrichment?.runtimeMinutes ?? null,
    mediaType
  );
  const noteText = recommendation?.message?.trim();
  const fromUsername = recommendation?.fromUsername;

  return (
    <PrefetchMediaDetailsOnHover mediaId={title.id} mediaType={mediaType}>
      <article data-testid="media-card-container" className={styles.card}>
        <div className={styles.frame}>
          {inWatchList && <span className={styles.tape}>On your list</span>}
          <Link
            href={href}
            className={styles.window}
            aria-label={`Media card for ${name}`}
            prefetch={false}
          >
            {title.poster_path ? (
              <Image
                src={tmdbImageUrl(title.poster_path, "w500")}
                alt={`Poster for ${name}`}
                fill
                sizes="(min-width: 1024px) 20vw, 50vw"
                draggable={false}
              />
            ) : (
              <span
                data-testid="no-image-fallback"
                className={cn(styles.edgePrint, "absolute inset-x-3 bottom-3 text-bench-ink")}
              >
                No image
              </span>
            )}
          </Link>
        </div>

        <div className={styles.edgeRow}>
          {rating.value > 0 && (
            <span className={cn(styles.edgePrint, styles.edgeRating)}>
              <RatingMark rating={rating.value} className={ratingColour(rating.value)} />
              <span className={cn(styles.edgeValue, ratingColour(rating.value))}>{rating.value.toFixed(1)}</span>{" "}
              {rating.source}
            </span>
          )}
          {runtime !== "N/A" && (
            <span className={styles.edgePrint} aria-label={`Runtime: ${runtime}`}>
              {runtime}
            </span>
          )}
        </div>

        <Link href={href} className={styles.caption} prefetch={false}>
          <span className={styles.name}>{name}</span>
          {genre && <span className={styles.genre}>{genre}</span>}
        </Link>

        {fromUsername && (
          <figure className={styles.note}>
            {noteText && <blockquote>{noteText}</blockquote>}
            <figcaption>From {fromUsername}</figcaption>
          </figure>
        )}

        {(canWatchLater || canRecommend) && (
          <div data-testid="card-actions-section" className={styles.actions}>
            {canWatchLater && (
              <WatchLaterButton
                mediaId={title.id}
                mediaType={mediaType}
                title={name}
                showText={false}
                className={ACTION_BUTTON}
              />
            )}
            {canRecommend && (
              <RecommendFeature
                mediaId={title.id}
                mediaType={mediaType}
                mediaTitle={name}
                showText={false}
                className={cn(ACTION_BUTTON, "p-3 sm:p-3")}
              />
            )}
          </div>
        )}
      </article>
    </PrefetchMediaDetailsOnHover>
  );
}
