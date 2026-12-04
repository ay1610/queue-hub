"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { CardContainer, CardBody, CardItem } from "@/components/ui/3d-card";
import { WatchLaterButton } from "../watch-later/WatchLaterButton";
import { RecommendFeature } from "../recommend/RecommendFeature";
import { RecommendationBubble } from "./RecommendationBubble";
import { CircularRating } from "@/components/media-rating-badge/CircularRating";
import { MediaRatingBadge } from "@/components/media-rating-badge/MediaRatingBadge";
import { RuntimeBadge } from "./RuntimeBadge";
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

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

/**
 * How the card is drawn.
 *   flat     a plain poster tile with the rating and watch-later button on the poster
 *   large    a 3D card with a rating dial and full-width action buttons
 *   compact  a smaller 3D card with the rating and watch-later button over the poster
 */
export type TitleCardVariant = "flat" | "large" | "compact";

export interface TitleCardProps {
  title: CardTitle;
  mediaType: MediaType;
  /** Runtime and IMDb rating. The card shows the TMDB rating until it arrives. */
  enrichment?: TitleEnrichment;
  variant?: TitleCardVariant;
  /** Which buttons the card offers. Watch-later membership comes from the watch-list module. */
  actions?: readonly TitleCardAction[];
  recommendation?: CardRecommendation;
}

/** A click on an action must not follow the card's link. */
const stopLink = {
  onClick: (e: React.SyntheticEvent) => e.stopPropagation(),
  onMouseDown: (e: React.SyntheticEvent) => e.stopPropagation(),
  onTouchStart: (e: React.SyntheticEvent) => e.stopPropagation(),
};

/** The rating a card shows. IMDb's when enrichment has it, otherwise TMDB's. */
function shownRating(title: CardTitle, enrichment?: TitleEnrichment) {
  const imdb = enrichment?.rating;
  return {
    value: imdb?.averageRating ?? title.vote_average ?? 0,
    source: imdb ? ("IMDb" as const) : ("TMDb" as const),
    votes: imdb?.numVotes ?? 0,
  };
}

export function TitleCard({
  title,
  mediaType,
  enrichment,
  variant = "large",
  actions = ALL_ACTIONS,
  recommendation,
}: TitleCardProps) {
  const name = getMediaTitle(title);
  const { data: genreList } = useGenres(mediaType);
  const genre = getMediaGenre(title, genreList);
  const rating = shownRating(title, enrichment);
  const canWatchLater = actions.includes("watch-later");
  const canRecommend = actions.includes("recommend");
  const href = `/${mediaType}/${title.id}`;

  if (variant === "flat") {
    return (
      <Link
        href={href}
        className="rounded shadow flex flex-col items-center relative hover:ring-2 hover:ring-primary transition-all duration-150 p-2 w-full"
        aria-label={`Media card for ${name}`}
        prefetch={false}
      >
        <div className="relative w-full flex justify-center">
          <div className="w-full">
            {title.poster_path ? (
              <Image
                src={tmdbImageUrl(title.poster_path, "w780")}
                alt={`Poster for ${name}`}
                width={500}
                height={700}
                className="rounded mb-2 w-full h-auto aspect-[2/3]"
                priority={false}
                draggable={false}
              />
            ) : (
              <div className="rounded mb-2 w-full h-auto aspect-[2/3] bg-gray-800 flex items-center justify-center text-gray-400">
                No Image
              </div>
            )}
          </div>
          <div className="absolute bottom-2 left-2 z-10">
            <MediaRatingBadge voteAverage={rating.value} votes={rating.votes} />
          </div>
          {canWatchLater && (
            <div className="absolute bottom-2 right-2 z-10">
              <WatchLaterButton mediaId={title.id} mediaType={mediaType} title={name} />
            </div>
          )}
        </div>
        <div className="text-center mt-2" aria-label={`Media title and date for ${name}`}>
          <div className="font-semibold line-clamp-2 text-base">{name}</div>
          <div className="text-muted-foreground mt-1 text-xs">{genre}</div>
          {enrichment?.runtimeMinutes ? (
            <div className="flex flex-col items-center mt-1 gap-0.5" aria-label="Runtime info">
              <span className="text-xs text-gray-500">{enrichment.runtimeMinutes} min</span>
            </div>
          ) : null}
        </div>
      </Link>
    );
  }

  const compact = variant === "compact";
  const hasRecommendation = Boolean(
    recommendation?.fromUsername || recommendation?.fromUserImage || recommendation?.message
  );
  const cardSize = compact
    ? cn(
        "p-1 w-full max-w-[208px] mx-auto",
        hasRecommendation ? "h-[540px]" : "h-[500px]"
      )
    : "p-2 w-full max-w-[340px] h-[600px] sm:h-[640px]";
  const posterClass = compact
    ? "rounded-lg mb-0.5 sm:mb-1 w-full h-auto aspect-[2/3]"
    : "rounded-lg mb-1 sm:mb-2 w-full h-auto aspect-[2/3]";
  const titleSize = compact ? "text-xs" : "text-sm";
  const genreSize = compact ? "text-[10px]" : "text-xs";
  const { formatted: formattedRuntime } = getFormattedRuntimeWithBadge(
    enrichment?.runtimeMinutes ?? null,
    mediaType
  );

  const card = (
    <div data-testid="media-card-container" className={cn("block", cardSize)}>
      <CardContainer className="w-full h-full">
        <CardBody className="w-full h-full flex flex-col items-center rounded-lg p-1 bg-white/80 dark:bg-zinc-900/80 overflow-hidden">
          <div className="w-full flex flex-col items-center">
            <Link
              href={href}
              className="w-full block z-0"
              aria-label={`Media card for ${name}`}
              prefetch={false}
            >
              <CardItem className="w-full">
                {recommendation?.fromUsername && (
                  <RecommendationBubble
                    fromUsername={recommendation.fromUsername}
                    fromUserImage={recommendation.fromUserImage}
                    message={recommendation.message}
                  />
                )}
                <div className="relative w-full aspect-[2/3] flex justify-center items-center">
                  {title.poster_path ? (
                    <Image
                      src={tmdbImageUrl(title.poster_path, compact ? "w500" : "w780")}
                      alt={`Poster for ${name}`}
                      fill
                      className={cn("object-cover w-full h-full rounded-lg aspect-[2/3]", posterClass)}
                    />
                  ) : (
                    <div
                      data-testid="no-image-fallback"
                      className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-500 rounded-lg aspect-[2/3]"
                    >
                      <span className="block text-xs text-gray-400">No Image</span>
                    </div>
                  )}
                  {compact && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div
                            className="absolute left-1 top-1"
                            {...stopLink}
                            aria-label={`${rating.value.toFixed(1)} rating`}
                          >
                            <CircularRating
                              rating={rating.value}
                              source={rating.source}
                              size="small"
                              showLabel={false}
                              className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
                            />
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="right" align="start">
                          <span>
                            {rating.source} {rating.value.toFixed(1)}
                          </span>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                  {compact && canWatchLater && (
                    <CompactWatchLater mediaId={title.id} mediaType={mediaType} title={name} />
                  )}
                </div>
              </CardItem>
            </Link>

            {!compact && (
              <div className="w-full mt-4 flex justify-center">
                <CircularRating
                  rating={rating.value}
                  source={rating.source}
                  className="mx-auto"
                />
              </div>
            )}

            <Link
              href={href}
              className="w-full block text-center mt-3 z-0"
              aria-label={`Media card for ${name}`}
              prefetch={false}
            >
              <CardItem className="w-full text-center p-0 m-0">
                <div className={cn("line-clamp-2 m-0 p-0 mb-0.5 sm:mb-1 mt-0 font-medium", titleSize)}>
                  {name}
                </div>
                <div className={cn("m-0 p-0 mt-0 text-muted-foreground line-clamp-1", genreSize)}>
                  {genre}
                </div>
                {formattedRuntime !== "N/A" && (
                  <div className="flex flex-col items-center mt-1 gap-0.5" aria-label="Runtime info">
                    <RuntimeBadge
                      data-testid="runtime-badge"
                      formattedRuntime={formattedRuntime}
                      glass
                      className="text-gray-500 px-2 py-0.5 text-[10px]"
                    />
                  </div>
                )}
              </CardItem>
            </Link>
          </div>

          {/* Actions sit outside the links. Compact cards get an icon-only row. */}
          <div className="w-full mt-2 px-1 relative z-10">
            <div
              data-testid="card-actions-section"
              className={cn(
                "w-full pointer-events-auto",
                compact
                  ? "flex flex-row items-center justify-center gap-2"
                  : "flex flex-col items-center gap-2 p-2 bg-gray-50/90 dark:bg-zinc-800/95 rounded-lg"
              )}
              {...stopLink}
            >
              {!compact && canWatchLater && (
                <div {...stopLink} className="w-full">
                  <WatchLaterButton
                    mediaId={title.id}
                    mediaType={mediaType}
                    title={name}
                    showText
                    className="w-full h-9"
                  />
                </div>
              )}

              {canRecommend &&
                (compact ? (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div {...stopLink}>
                          <RecommendFeature
                            mediaId={title.id}
                            mediaType={mediaType}
                            mediaTitle={name}
                            showText={false}
                            className="w-8 h-8 sm:w-9 sm:h-9 p-1.5 sm:p-2"
                          />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="top" align="center">
                        <span>Recommend</span>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  <div {...stopLink} className="w-full">
                    <RecommendFeature
                      mediaId={title.id}
                      mediaType={mediaType}
                      mediaTitle={name}
                      showText
                      className="w-full h-9"
                    />
                  </div>
                ))}
            </div>
          </div>
        </CardBody>
      </CardContainer>
    </div>
  );

  return (
    <PrefetchMediaDetailsOnHover mediaId={title.id} mediaType={mediaType}>
      {card}
    </PrefetchMediaDetailsOnHover>
  );
}

/** The glass watch-later button over a compact card's poster. Its tooltip reads membership from the watch-list module. */
function CompactWatchLater({
  mediaId,
  mediaType,
  title,
}: {
  mediaId: number;
  mediaType: MediaType;
  title: string;
}) {
  const isInWatchLater = useIsInWatchLater(mediaId, mediaType);
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className="absolute right-1 top-1 sm:right-2 sm:top-2 pointer-events-auto z-10"
            {...stopLink}
          >
            <WatchLaterButton
              mediaId={mediaId}
              mediaType={mediaType}
              title={title}
              showText={false}
              variant="ghost"
              className={cn(
                // size & shape
                "relative w-8 h-8 sm:w-9 sm:h-9 p-1.5 sm:p-2 rounded-xl",
                // iOS-style Liquid Glass: strong blur, saturation, slight brightness boost
                "backdrop-blur-xl backdrop-saturate-150 backdrop-brightness-110",
                // clear glass over media with subtle tint (auto adapts in dark)
                "bg-white/12 dark:bg-white/10 text-white",
                // ring + shadow for depth and legibility
                "ring-1 ring-white/40 dark:ring-white/25 shadow-[0_2px_10px_rgba(0,0,0,0.35)]",
                // highlight sheen using a gradient overlay
                "before:content-[''] before:absolute before:inset-0 before:rounded-[inherit] before:pointer-events-none before:bg-[linear-gradient(180deg,rgba(255,255,255,0.9)_0%,rgba(255,255,255,0.2)_36%,rgba(255,255,255,0)_100%)] before:opacity-40",
                // interaction affordances: lift slightly and brighten ring
                "transition-transform duration-200 motion-safe:hover:-translate-y-0.5 hover:ring-white/60 hover:shadow-[0_4px_16px_rgba(0,0,0,0.45)]"
              )}
            />
          </div>
        </TooltipTrigger>
        <TooltipContent side="left" align="start">
          <span>{isInWatchLater ? "In Watch List" : "Add to Watch List"}</span>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
