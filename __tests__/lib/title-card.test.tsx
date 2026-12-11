import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TitleCard, type CardTitle, type TitleCardProps } from "@/components/title-card/TitleCard";
import type { TitleEnrichment } from "@/lib/title-enrichment/types";

/** The card's world: the watch list and the genre list, served by a stand-in for the app's API. */
function serve(watchList: { mediaId: number; mediaType: "movie" | "tv" }[]) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const body = url.includes("/api/watch-later")
        ? { success: true, data: watchList }
        : { genres: [{ id: 18, name: "Drama" }] };
      return new Response(JSON.stringify(body), { status: 200 });
    })
  );
}

const fightClub: CardTitle = {
  id: 550,
  poster_path: "/poster.jpg",
  vote_average: 8.4,
  title: "Fight Club",
  genre_ids: [18],
};

const enrichment: TitleEnrichment = {
  imdbId: "tt0137523",
  runtimeMinutes: 139,
  rating: { averageRating: 8.8, numVotes: 2_000_000 },
};

function renderCard(props: Partial<TitleCardProps> = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <TitleCard title={fightClub} mediaType="movie" {...props} />
    </QueryClientProvider>
  );
}

describe("TitleCard", () => {
  beforeEach(() => serve([]));
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("links to the Title's page and shows its name and genre", async () => {
    renderCard();
    expect(screen.getAllByRole("link", { name: "Media card for Fight Club" })[0]).toHaveAttribute(
      "href",
      "/movie/550"
    );
    expect(await screen.findByText("Drama")).toBeInTheDocument();
  });

  it("shows the TMDB rating and no runtime until enrichment arrives", () => {
    renderCard();
    expect(screen.getByText("8.4")).toBeInTheDocument();
    expect(screen.getByText("TMDb")).toBeInTheDocument();
    expect(screen.queryByLabelText(/Runtime/)).not.toBeInTheDocument();
  });

  it("shows the IMDb rating and the runtime from enrichment", () => {
    renderCard({ enrichment });
    expect(screen.getByText("8.8")).toBeInTheDocument();
    expect(screen.getByText("IMDb")).toBeInTheDocument();
    expect(screen.getByLabelText("Runtime: 2h 19m")).toBeInTheDocument();
  });

  it("marks the rating with its tier, from whichever source shows", () => {
    renderCard();
    expect(screen.getByTestId("rating-mark")).toHaveAttribute("data-tier", "good");
    cleanup();
    renderCard({ title: { ...fightClub, vote_average: 5.4 } });
    expect(screen.getByTestId("rating-mark")).toHaveAttribute("data-tier", "poor");
    cleanup();
    renderCard({ title: { ...fightClub, vote_average: 6 } });
    expect(screen.getByTestId("rating-mark")).toHaveAttribute("data-tier", "average");
  });

  it("takes watch-list membership from the watch list, not from a prop", async () => {
    serve([{ mediaId: 550, mediaType: "movie" }]);
    renderCard();
    expect(await screen.findByRole("button", { name: /In Watch List/ })).toBeInTheDocument();
  });

  it("does not mix up a movie and a TV show with the same id", async () => {
    serve([{ mediaId: 550, mediaType: "tv" }]);
    renderCard();
    expect(await screen.findByRole("button", { name: /Watch Later/ })).toBeInTheDocument();
  });

  it("offers only the actions it is given", async () => {
    renderCard({ actions: ["watch-later"] });
    expect(await screen.findByRole("button", { name: /Watch Later/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Recommend/ })).not.toBeInTheDocument();
  });

  it("offers no buttons with no actions", () => {
    renderCard({ actions: [] });
    expect(screen.queryByRole("button", { name: /Watch Later|Recommend/ })).not.toBeInTheDocument();
  });

  it("names who recommended it", () => {
    renderCard({ recommendation: { fromUsername: "Queue Hub", message: "Go in blind" } });
    expect(screen.getByText(/Queue Hub/)).toBeInTheDocument();
    expect(screen.getByText("Go in blind")).toBeInTheDocument();
  });

  it("marks a Title on the watch list with a tape band, and only then", async () => {
    renderCard();
    await screen.findByRole("button", { name: "Watch Later" });
    expect(screen.queryByText("On your list")).not.toBeInTheDocument();
    cleanup();
    serve([{ mediaId: 550, mediaType: "movie" }]);
    renderCard();
    expect(await screen.findByText("On your list")).toBeInTheDocument();
  });

  it("shows the runtime in the same frame whatever the screen", () => {
    renderCard({ actions: ["watch-later"], enrichment });
    expect(screen.getByLabelText("Runtime: 2h 19m")).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
});
