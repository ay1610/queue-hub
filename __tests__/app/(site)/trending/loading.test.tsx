import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import MoviesLoading from "@/app/(site)/trending/movies/loading";
import TvLoading from "@/app/(site)/trending/tv-server/loading";

describe("trending route loading", () => {
  it.each([
    ["movies", MoviesLoading, "Trending Movies", "Loading trending movies"],
    ["tv", TvLoading, "Trending TV Shows", "Loading trending TV shows"],
  ])("%s shows a busy, named skeleton with hidden pieces", (_name, Loading, heading, grid) => {
    render(<Loading />);
    const page = screen.getByRole("main", { name: `${heading}, loading` });
    expect(page.getAttribute("aria-busy")).toBe("true");
    const region = screen.getByRole("region", { name: grid });
    expect(region.getAttribute("aria-busy")).toBe("true");
    expect(region.querySelectorAll("[aria-hidden='true']").length).toBeGreaterThan(0);
  });
});
