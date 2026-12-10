import React from "react";
import { describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MediaRatingBadge } from "@/components/media-rating-badge";
import { ratingTier } from "@/lib/rating";

describe("ratingTier", () => {
  it.each([
    [0, "poor"],
    [5.4, "poor"],
    [5.5, "average"],
    [6.9, "average"],
    [7, "good"],
    [10, "good"],
  ] as const)("puts %s in %s", (rating, tier) => {
    expect(ratingTier(rating)).toBe(tier);
  });
});

describe("MediaRatingBadge", () => {
  it.each([
    [4.9, "poor", "Poor"],
    [6.2, "average", "Average"],
    [8.1, "good", "Good"],
  ] as const)("marks %s as %s with a mark and a name, not hue alone", (rating, tier, name) => {
    render(
      <TooltipProvider>
        <MediaRatingBadge voteAverage={rating} />
      </TooltipProvider>
    );
    expect(screen.getByTestId("rating-mark")).toHaveAttribute("data-tier", tier);
    expect(screen.getByText(name)).toBeInTheDocument();
    cleanup();
  });
});
