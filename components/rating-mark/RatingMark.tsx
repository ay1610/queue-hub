import React from "react";
import { cn } from "@/lib/utils";
import { RATING_TIER_LABEL, ratingTier, type RatingTier } from "@/lib/rating";

/** Text colour and punched shape per tier. Shape carries the tier when hue cannot. */
const TIER_STYLE: Record<RatingTier, { colour: string; shape: string }> = {
  poor: {
    colour: "text-bench-rating-poor",
    shape: "h-2 w-2.5 [clip-path:polygon(0_0,100%_0,50%_100%)]",
  },
  average: {
    colour: "text-bench-rating-average",
    shape: "h-0.5 w-2.5",
  },
  good: {
    colour: "text-bench-rating-good",
    shape: "h-2 w-2.5 [clip-path:polygon(50%_0,100%_100%,0_100%)]",
  },
};

/** Text classes that colour a rating number to match its mark. */
export function ratingColour(rating: number): string {
  return TIER_STYLE[ratingTier(rating)].colour;
}

/** A small punched mark (down triangle, bar, up triangle) plus the tier name for screen readers. */
export function RatingMark({ rating, className }: { rating: number; className?: string }) {
  const tier = ratingTier(rating);
  return (
    <>
      <span
        aria-hidden="true"
        data-testid="rating-mark"
        data-tier={tier}
        className={cn("inline-block shrink-0 self-center bg-current", TIER_STYLE[tier].shape, className)}
      />
      <span className="sr-only">{RATING_TIER_LABEL[tier]}</span>
    </>
  );
}
