import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GhostFrame, GhostLine, GhostProjection, GhostRow } from "@/components/ghost/Ghost";
import { SearchResultSkeleton } from "@/components/search/SearchResultSkeleton";
import { TrendingSkeleton } from "@/components/trending/TrendingSkeleton";

describe("ghost pieces", () => {
  it("hide every piece from assistive tech", () => {
    const { container } = render(
      <>
        <GhostFrame size="cell" />
        <GhostFrame size="cell-lg" />
        <GhostFrame size="grid" />
        <GhostLine width="title" />
        <GhostLine width="label" />
        <GhostLine width="text" />
        <GhostProjection />
        <GhostRow count={2} />
      </>
    );
    for (const el of Array.from(container.children)) {
      expect(el.getAttribute("aria-hidden")).toBe("true");
    }
  });
});

describe("skeleton regions", () => {
  it("marks search results busy and gives them a name", () => {
    render(<SearchResultSkeleton />);
    const region = screen.getByRole("region", { name: "Loading search results" });
    expect(region.getAttribute("aria-busy")).toBe("true");
    expect(region.querySelectorAll("[aria-hidden='true']").length).toBeGreaterThan(0);
  });

  it("marks the trending page and its rail busy and names them", () => {
    render(<TrendingSkeleton mediaType="tv" />);
    const page = screen.getByRole("main", { name: "Trending TV Shows, loading" });
    expect(page.getAttribute("aria-busy")).toBe("true");
    expect(
      screen.getByRole("region", { name: "Trending TV Shows" }).getAttribute("aria-busy")
    ).toBe("true");
    expect(
      screen.getByRole("region", { name: "Loading trending TV shows" }).getAttribute("aria-busy")
    ).toBe("true");
  });
});
