import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tmdb } from "@/lib/tmdb/adapter";
import { TMDBNotFoundError } from "@/lib/types/tmdb";

// jsdom environment: `window` exists, so the adapter is on its browser path.
beforeEach(() => {
  vi.stubEnv("TMDB_API_KEY", "server-secret");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("tmdb adapter in the browser", () => {
  it("goes through the /api/tmdb proxy and sends no credential", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ id: 550 }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await tmdb.movie.details(550);

    const calls = fetchMock.mock.calls as unknown as Array<[string, RequestInit?]>;
    expect(calls).toHaveLength(1);
    const [url, init] = calls[0];
    expect(url).toBe(`${window.location.origin}/api/tmdb/movie/550`);
    expect(new Headers(init?.headers).has("Authorization")).toBe(false);
    expect(JSON.stringify(calls)).not.toContain("server-secret");
  });

  it("maps a proxied 404 to TMDBNotFoundError", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "Not found" }), { status: 404 }))
    );

    await expect(tmdb.tv.details(1)).rejects.toBeInstanceOf(TMDBNotFoundError);
  });
});
