import React from "react";
import { RatingMark, ratingColour } from "@/components/rating-mark/RatingMark";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

export interface MediaRatingBadgeProps {
  /** The vote_average (0-10) from TMDB or IMDb. */
  voteAverage: number;
  /** IMDb vote count. Without it the tooltip reads as a plain rating. */
  votes?: number | null;
}

/** A rating out of 10, cut square and printed in the bench's caps style. */
export function MediaRatingBadge({ voteAverage, votes = 0 }: MediaRatingBadgeProps) {
  const rating = voteAverage || 0;
  const label = votes
    ? `IMDB Rating: ${rating.toFixed(1)} / 10 with ${votes} votes`
    : `Rating: ${rating.toFixed(1)} / 10`;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="inline-flex items-baseline gap-1.5 bg-bench-frame px-2.5 py-1 text-sm font-bold tabular-nums text-bench-ink">
          <RatingMark rating={rating} className={ratingColour(rating)} />
          <span className={`font-extrabold ${ratingColour(rating)}`}>{rating.toFixed(1)}</span>
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-bench-muted">/ 10</span>
        </div>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
