import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WatchLaterButton } from "@/components/watch-later/WatchLaterButton";

vi.mock("sonner", () => ({ toast: { loading: vi.fn(), success: vi.fn(), error: vi.fn() } }));

/** /api/watch-later whose first GET waits for `release()`. Logs every write. */
function stubApi(saved: Array<{ mediaId: number; mediaType: "movie" | "tv" }>) {
  const writes: string[] = [];
  let release!: () => void;
  const listReady = new Promise<void>((r) => (release = r));
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      if (method === "GET") {
        await listReady;
        return Response.json({ data: saved });
      }
      writes.push(method);
      return new Response(null, { status: 200 });
    })
  );
  return { writes, release };
}

function renderButton() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <WatchLaterButton mediaId={1396} mediaType="tv" showText />
    </QueryClientProvider>
  );
}

// YAT-58: before the list loads, the button must not claim "Watch Later" for a saved title,
// and a click must not reach the server with a guess.
describe("WatchLaterButton while the watch list loads", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is busy and ignores clicks until membership is known, then shows the saved state", async () => {
    const api = stubApi([{ mediaId: 1396, mediaType: "tv" }]);
    renderButton();

    const button = screen.getByRole("button", { name: "Checking watch list" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("Watch Later")).toBeNull();
    fireEvent.click(button);

    api.release();
    expect(await screen.findByRole("button", { name: "In Watch List" })).toBeEnabled();
    expect(api.writes).toEqual([]);
  });

  it("offers Watch Later once the list shows the title is not saved, and a click adds it", async () => {
    const api = stubApi([]);
    renderButton();
    api.release();

    fireEvent.click(await screen.findByRole("button", { name: "Watch Later" }));
    await waitFor(() => expect(api.writes).toEqual(["POST"]));
  });
});
