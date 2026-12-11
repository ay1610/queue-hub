import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import WatchLater from "@/components/watch-later/WatchLater";

/**
 * YAT-39: what one click and a fast double click do on a /watch-list row.
 *
 * The watch list page with a stand-in for the app's API. /api/watch-later keeps real rows and
 * answers like the route (DELETE of a missing row is a 404). The other endpoints the page reads
 * (recommendations, title details, enrichment) answer with fixed data.
 *
 * The intended behaviour, from the formal-watch-later model: a click decides from the cached
 * list, and the button shows that same cache. So one click removes the row, and a second click
 * that lands before the row has gone flips the title back. Either way the screen ends equal to
 * the database, and the browser never sends DELETE twice.
 */
class FakeApi {
  rows: Array<{ mediaId: number; mediaType: "movie" | "tv" }> = [];
  writes: string[] = [];

  fetch = async (input: string, init?: RequestInit): Promise<Response> => {
    const url = String(input);
    const method = init?.method ?? "GET";
    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
      });

    if (url.endsWith("/api/watch-later")) {
      if (method === "GET") return json({ success: true, data: [...this.rows] });
      const { mediaId, mediaType } = JSON.parse(String(init?.body));
      const has = this.rows.some((r) => r.mediaId === mediaId && r.mediaType === mediaType);
      if (method === "POST") {
        if (!has) this.rows.unshift({ mediaId, mediaType });
        this.writes.push(`POST ${mediaId}-${mediaType} -> 200`);
        return json({ success: true });
      }
      this.rows = this.rows.filter((r) => !(r.mediaId === mediaId && r.mediaType === mediaType));
      const status = has ? 200 : 404;
      this.writes.push(`DELETE ${mediaId}-${mediaType} -> ${status}`);
      return json(
        has ? { success: true } : { error: "Item not found in watch-later list" },
        status
      );
    }
    if (url.endsWith("/api/recommendation")) return json({ recommendations: [] });
    if (url.endsWith("/api/title-enrichment")) return json({ data: {} });
    if (url.includes("/api/tmdb/movie/603")) {
      return json({
        id: 603,
        title: "The Matrix",
        poster_path: "/m.jpg",
        vote_average: 8.2,
        genres: [],
      });
    }
    if (url.includes("/api/tmdb/movie/550")) {
      return json({
        id: 550,
        title: "Fight Club",
        poster_path: "/f.jpg",
        vote_average: 8.4,
        genres: [],
      });
    }
    if (url.includes("/api/tmdb/genre/")) return json({ genres: [] });
    return json({}, 404);
  };
}

let api: FakeApi;

beforeEach(() => {
  api = new FakeApi();
  api.rows = [
    { mediaId: 603, mediaType: "movie" },
    { mediaId: 550, mediaType: "movie" },
  ];
  vi.stubGlobal("fetch", api.fetch);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function openWatchList() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <WatchLater />
    </QueryClientProvider>
  );
  await screen.findByRole("link", { name: "Media card for The Matrix" });
  await screen.findByRole("link", { name: "Media card for Fight Club" });
}

/** The watch-list button on the row for `name`. Null once the row has gone. */
function rowButton(name: string): HTMLElement | null {
  const card = screen.queryByRole("link", { name: `Media card for ${name}` });
  const row = card?.closest("li");
  if (!row) return null;
  return within(row as HTMLElement).queryByRole("button", {
    name: /^(In Watch List|Watch Later)$/,
  });
}

/** Let every request settle and the final refetch land. */
async function settle() {
  for (let i = 0; i < 10; i += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
}

describe("/watch-list row button (YAT-39)", () => {
  it("one click removes the row, and the row and the database agree", async () => {
    await openWatchList();
    expect(rowButton("The Matrix")).toHaveAttribute("aria-label", "In Watch List");

    fireEvent.click(rowButton("The Matrix")!);
    await waitFor(() => expect(rowButton("The Matrix")).toBeNull());
    await settle();

    expect(api.writes).toEqual(["DELETE 603-movie -> 200"]);
    expect(api.rows).toEqual([{ mediaId: 550, mediaType: "movie" }]);
    expect(rowButton("The Matrix")).toBeNull();
    expect(rowButton("Fight Club")).toHaveAttribute("aria-label", "In Watch List");
  });

  it("a second click that lands before the row has gone re-adds the title, never DELETEing twice", async () => {
    await openWatchList();
    const button = rowButton("The Matrix")!;

    // Two clicks on the same button before React re-renders: a fast double click.
    fireEvent.click(button);
    fireEvent.click(button);
    await settle();

    expect(api.writes).toEqual(["DELETE 603-movie -> 200", "POST 603-movie -> 200"]);
    expect(api.rows.some((r) => r.mediaId === 603)).toBe(true);
    // The row is back and its button matches the database.
    await waitFor(() =>
      expect(rowButton("The Matrix")).toHaveAttribute("aria-label", "In Watch List")
    );
    expect(rowButton("Fight Club")).toHaveAttribute("aria-label", "In Watch List");
  });

  it("three fast clicks end removed, and the screen still matches the database", async () => {
    await openWatchList();
    const button = rowButton("The Matrix")!;

    fireEvent.click(button);
    fireEvent.click(button);
    fireEvent.click(button);
    await settle();

    expect(api.writes).toEqual([
      "DELETE 603-movie -> 200",
      "POST 603-movie -> 200",
      "DELETE 603-movie -> 200",
    ]);
    expect(api.rows).toEqual([{ mediaId: 550, mediaType: "movie" }]);
    await waitFor(() => expect(rowButton("The Matrix")).toBeNull());
  });
});
