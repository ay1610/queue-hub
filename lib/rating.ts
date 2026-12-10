/** Where a rating (0-10) falls on the three-step scale. */
export type RatingTier = "poor" | "average" | "good";

/** A rating below this is poor. */
export const AVERAGE_FROM = 5.5;
/** A rating at or above this is good. */
export const GOOD_FROM = 7;

export function ratingTier(rating: number): RatingTier {
  if (rating >= GOOD_FROM) return "good";
  if (rating >= AVERAGE_FROM) return "average";
  return "poor";
}

export const RATING_TIER_LABEL: Record<RatingTier, string> = {
  poor: "Poor",
  average: "Average",
  good: "Good",
};
