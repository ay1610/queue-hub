import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ratingTier } from "@/lib/rating";
import { MediaRatingBadge } from "@/components/media-rating-badge";
import { TooltipProvider } from "@/components/ui/tooltip";

describe("ratingTier", () => {
  it.each([
    [9.1, "good"],
    [7, "good"],
    [6.9, "average"],
    [5, "average"],
    [4.9, "poor"],
    [1.2, "poor"],
  ])("reads %s as %s", (value, tier) => {
    expect(ratingTier(value)).toBe(tier);
  });

  it.each([[0], [null], [undefined], [Number.NaN], [-1]])("has no step for %s", (value) => {
    expect(ratingTier(value)).toBeNull();
  });
});

describe("MediaRatingBadge", () => {
  const renderBadge = (voteAverage: number) =>
    render(
      <TooltipProvider>
        <MediaRatingBadge voteAverage={voteAverage} />
      </TooltipProvider>
    );

  it.each([
    [8.8, "good", "bg-bench-rating-good"],
    [6.0, "average", "bg-bench-rating-average"],
    [3.5, "poor", "bg-bench-rating-poor"],
  ])("fills a %s rating with the %s step", (value, tier, fill) => {
    renderBadge(value);
    const badge = screen.getByText(value.toFixed(1));
    expect(badge).toHaveAttribute("data-tier", tier);
    expect(badge).toHaveClass(fill, "text-bench-on-rating");
  });

  it("stays a plain frame when there is no rating", () => {
    renderBadge(0);
    expect(screen.getByText("0.0")).toHaveAttribute("data-tier", "none");
  });
});
