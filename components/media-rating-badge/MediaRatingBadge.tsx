import React from "react";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { ratingTier, type RatingTier } from "@/lib/rating";
import { cn } from "@/lib/utils";

export interface MediaRatingBadgeProps {
  /** The vote_average (0-10) from TMDB or IMDb. */
  voteAverage: number;
  /** IMDb vote count. Without it the tooltip reads as a plain rating. */
  votes?: number | null;
}

/** Each step of the scale is a flat fill from the bench palette, with the text tuned to it. */
const FILL: Record<RatingTier, string> = {
  poor: "bg-bench-rating-poor",
  average: "bg-bench-rating-average",
  good: "bg-bench-rating-good",
};

/** A rating out of 10, cut square and printed in the bench's caps style, filled by its step. */
export function MediaRatingBadge({ voteAverage, votes = 0 }: MediaRatingBadgeProps) {
  const rating = voteAverage || 0;
  const tier = ratingTier(rating);
  const label = votes
    ? `IMDB Rating: ${rating.toFixed(1)} / 10 with ${votes} votes`
    : `Rating: ${rating.toFixed(1)} / 10`;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          data-tier={tier ?? "none"}
          className={cn(
            "inline-flex items-baseline gap-1 px-2.5 py-1 text-sm font-bold tabular-nums",
            tier ? [FILL[tier], "text-bench-on-rating"] : "bg-bench-frame text-bench-ink"
          )}
        >
          {rating.toFixed(1)}
          <span
            className={cn(
              "text-xs font-bold uppercase tracking-[0.08em]",
              tier ? "text-bench-on-rating" : "text-bench-muted"
            )}
          >
            / 10
          </span>
        </div>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
