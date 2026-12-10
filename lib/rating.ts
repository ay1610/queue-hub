/**
 * The three steps a rating out of 10 reads as.
 *
 *   ratingTier(8.8) -> "good"
 *   ratingTier(6.1) -> "average"
 *   ratingTier(3.9) -> "poor"
 *   ratingTier(0)   -> null (no rating yet)
 *
 * Each step has a bench token (`--bench-rating-<tier>`), light and dark, so a good and a poor
 * Title never print alike. 7 and up is good, under 5 is poor.
 */
export type RatingTier = "poor" | "average" | "good";

export function ratingTier(value: number | null | undefined): RatingTier | null {
  if (!value || value <= 0 || !Number.isFinite(value)) return null;
  if (value >= 7) return "good";
  if (value >= 5) return "average";
  return "poor";
}
