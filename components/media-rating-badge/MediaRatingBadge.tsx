import React from "react";
// import { cn } from "@/lib/utils";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

/**
 * Props for the MediaRatingBadge component.
 */
export interface MediaRatingBadgeProps {
  /**
   * The vote_average (0-10) from TMDB or other source.
   */
  voteAverage: number;
  /**
   * Optional: aria-label for accessibility.
   */
  votes?: number | null;
  /**
   * Optional: size of the badge ('sm' | 'md' | 'lg'). Default is 'md'.
   */
  size?: "sm" | "md" | "lg";
}

/**
 * Returns the appropriate color classes for the badge based on the rating value.
 */
export function getRatingClasses(rating: number) {
  if (rating < 4) return { ratingColor: "bg-destructive", textColor: "text-white" };
  if (rating < 7) return { ratingColor: "bg-muted-foreground", textColor: "text-background" };
  return { ratingColor: "bg-primary", textColor: "text-primary-foreground" };
}

// Helper to get size classes
// Removed unused sizeMap

const getGradient = (rating: number) => {
  if (rating >= 9) return "bg-primary"; // Excellent
  if (rating >= 8) return "bg-primary"; // Very Good
  if (rating >= 7) return "bg-primary"; // Good
  if (rating >= 5) return "bg-muted-foreground"; // Average
  if (rating > 0) return "bg-destructive"; // Poor
  return "bg-muted-foreground"; // No rating
};

/**
 * MediaRatingBadge displays a circular, color-coded badge for a media rating out of 10.
 * Green: ≥7, Yellow: 4–6.9, Red: <4.
 */
export function MediaRatingBadge({ voteAverage, votes = 0 }: Omit<MediaRatingBadgeProps, "size">) {
  const rating = voteAverage || 0;
  const label = votes === 0
    ? `Rating: ${rating.toFixed(1)} / 10`
    : `IMDB Rating: ${rating.toFixed(1)} / 10 with ${votes} votes`;
  const gradient = getGradient(rating);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {/* <span
          className={cn(
            "flex items-center justify-center rounded-full font-bold shadow-lg border-4 border-white",
            ratingColor,
            textColor,
            sizeClasses,
            paddingClasses
          )}
          aria-label={`${label || "Audience Score"}: ${rating.toFixed(1)}`}
        >
          {rating.toFixed(1)}
        </span> */}
        <div
          className={`inline-flex items-center text-white text-sm font-bold px-3 py-1 rounded-md ${gradient}`}
        >
          <span className="mr-1">★</span> {rating.toFixed(1)}
        </div>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
