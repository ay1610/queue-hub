import React from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { TitleDetailState } from "@/lib/title-detail/types";

const detailState = vi.hoisted(() => ({ current: { status: "loading" } as unknown }));
vi.mock("@/lib/title-detail/hooks", () => ({
  useTitleDetail: () => detailState.current as TitleDetailState,
}));

import { MediaDetailPage } from "@/components/MediaDetailPage";

describe("title page while loading", () => {
  beforeEach(() => {
    detailState.current = { status: "loading" };
  });

  it("marks a movie busy and gives it a name, with no Loading text", () => {
    render(<MediaDetailPage id={550} mediaType="movie" />);
    const region = screen.getByRole("region", { name: "Loading movie" });
    expect(region.getAttribute("aria-busy")).toBe("true");
    expect(screen.queryByText("Loading...")).toBeNull();
  });

  it("names a TV show's region for a TV show", () => {
    render(<MediaDetailPage id={1399} mediaType="tv" />);
    expect(screen.getByRole("region", { name: "Loading TV show" }).getAttribute("aria-busy")).toBe(
      "true"
    );
  });

  it("hides every shape from assistive tech", () => {
    render(<MediaDetailPage id={550} mediaType="movie" />);
    const region = screen.getByRole("region", { name: "Loading movie" });
    const shapes = region.querySelectorAll("[aria-hidden='true']");
    // Projected frame, poster window, title and tagline, details, three actions and three overview lines.
    expect(shapes.length).toBe(11);
    expect(region.textContent).toBe("");
  });

  it("leaves not-found as plain text, not a skeleton", () => {
    detailState.current = { status: "not-found" };
    render(<MediaDetailPage id={0} mediaType="movie" />);
    expect(screen.getByText("Movie not found.")).toBeTruthy();
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("leaves an error as plain text, not a skeleton", () => {
    detailState.current = { status: "error", message: "boom" };
    render(<MediaDetailPage id={550} mediaType="movie" />);
    expect(screen.getByText("Error: boom")).toBeTruthy();
    expect(screen.queryByRole("region")).toBeNull();
  });
});
