import React from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MediaContent } from "../media-detail/MediaContent";
import type { TitleDetail } from "@/lib/title-detail/types";

const useSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth-client", () => ({ authClient: { useSession } }));

// The two account-only actions are stubbed: this test is about which set shows, not how they work.
vi.mock("../watch-later/WatchLaterButton", () => ({
  WatchLaterButton: () => <button aria-label="Watch Later">member watch later</button>,
}));
vi.mock("../recommend/RecommendFeature", () => ({
  RecommendFeature: () => <button aria-label="Recommend to a Friend">member recommend</button>,
}));
vi.mock("../media-trailer-dialog", () => ({ MediaTrailerDialog: () => null }));
vi.mock("../media-rating-badge", () => ({ MediaRatingBadge: () => null }));

const detail: TitleDetail = {
  id: 550,
  mediaType: "movie",
  title: "Fight Club",
  tagline: "",
  overview: "An insomniac and a soap salesman.",
  backdropPath: null,
  posterPath: null,
  genres: [],
  trailer: undefined,
  runtime: "2h 19m",
  rating: null,
  providers: null,
};

describe("MediaContent actions", () => {
  beforeEach(() => vi.clearAllMocks());

  it("sends a signed-out visitor to sign in from Watch Later and Recommend", () => {
    useSession.mockReturnValue({ data: null, isPending: false });
    render(<MediaContent detail={detail} />);
    expect(screen.getByRole("link", { name: /watch later/i })).toHaveAttribute("href", "/sign-in");
    expect(screen.getByRole("link", { name: /recommend/i })).toHaveAttribute("href", "/sign-in");
    expect(screen.queryByText("member watch later")).not.toBeInTheDocument();
  });

  it("shows the real actions to a signed-in visitor, a Guest included", () => {
    useSession.mockReturnValue({ data: { user: { isAnonymous: true } }, isPending: false });
    render(<MediaContent detail={detail} />);
    expect(screen.getByText("member watch later")).toBeInTheDocument();
    expect(screen.getByText("member recommend")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /sign in/i })).not.toBeInTheDocument();
  });

  it("shows neither set while the session loads", () => {
    useSession.mockReturnValue({ data: null, isPending: true });
    render(<MediaContent detail={detail} />);
    expect(screen.queryByText("member watch later")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /sign in/i })).not.toBeInTheDocument();
  });
});
