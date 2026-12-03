// @vitest-environment node
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const externalIds = vi.hoisted(() => ({
  movie: vi.fn(),
  tv: vi.fn(),
}));
vi.mock("@/lib/tmdb/adapter", () => ({
  tmdb: { movie: { externalIds: externalIds.movie }, tv: { externalIds: externalIds.tv } },
}));

import { createEnricher, enrichTitles } from "@/lib/title-enrichment/enrich";
import type { EnrichmentPorts } from "@/lib/title-enrichment/ports";
import { cardEnrichment, titleKey } from "@/lib/title-enrichment/types";

beforeEach(() => {
  externalIds.movie.mockReset();
  externalIds.tv.mockReset();
});

describe("enrichTitles against local Postgres, TMDB mocked", () => {
  // Skipped without DATABASE_URL, and refuses anything that is not a local database because the test inserts rows.
  const url = process.env.DATABASE_URL ?? "";
  const isLocalDb = /localhost|127\.0\.0\.1/.test(url);
  const suite = isLocalDb ? describe : describe.skip;

  suite("with seeded IMDb tables", () => {
    const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
    const ids = ["tt9990001", "tt9990002", "tt9990003"];
    const cleanup = async () => {
      await prisma.runtime_data.deleteMany({ where: { tconst: { in: ids } } });
      await prisma.title_ratings.deleteMany({ where: { tconst: { in: ids } } });
    };

    beforeAll(async () => {
      await cleanup();
      await prisma.runtime_data.createMany({
        data: [
          { tconst: ids[0], title_type: "movie", primary_title: "A", runtime_minutes: 120 },
          { tconst: ids[1], title_type: "tvSeries", primary_title: "B", runtime_minutes: 45 },
          { tconst: ids[2], title_type: "movie", primary_title: "C", runtime_minutes: null },
        ],
      });
      await prisma.title_ratings.createMany({
        data: [
          { tconst: ids[0], average_rating: 8.1, num_votes: 1000 },
          { tconst: ids[1], average_rating: 7.2, num_votes: null },
        ],
      });
    });

    afterAll(async () => {
      await cleanup();
      await prisma.$disconnect();
    });

    it("keys runtime and rating by Title, so a movie and a TV show with the same id do not collide", async () => {
      // Same TMDB id 7 for a movie and a TV show, different IMDb ids.
      externalIds.movie.mockResolvedValue({ imdb_id: ids[0] });
      externalIds.tv.mockResolvedValue({ imdb_id: ids[1] });

      const result = await enrichTitles([
        { id: 7, mediaType: "movie" },
        { id: 7, mediaType: "tv" },
      ]);

      expect(result[titleKey({ id: 7, mediaType: "movie" })]).toEqual({
        imdbId: ids[0],
        runtimeMinutes: 120,
        rating: { averageRating: 8.1, numVotes: 1000 },
      });
      expect(result[titleKey({ id: 7, mediaType: "tv" })]).toEqual({
        imdbId: ids[1],
        runtimeMinutes: 45,
        rating: { averageRating: 7.2, numVotes: null },
      });
    });

    it("reports nulls for a Title whose IMDb id has no runtime or rating rows", async () => {
      externalIds.movie.mockResolvedValue({ imdb_id: "tt9990999" });

      const result = await enrichTitles([{ id: 1, mediaType: "movie" }]);

      expect(result["movie:1"]).toEqual({
        imdbId: "tt9990999",
        runtimeMinutes: null,
        rating: null,
      });
    });

    it("returns a runtime without a rating when only the runtime row has data", async () => {
      externalIds.movie.mockResolvedValue({ imdb_id: ids[2] });

      const result = await enrichTitles([{ id: 2, mediaType: "movie" }]);

      expect(result["movie:2"]).toEqual({ imdbId: ids[2], runtimeMinutes: null, rating: null });
    });
  });
});

describe("createEnricher with injected ports", () => {
  const stats = (ids: string[]) =>
    new Map(
      ids.map((id) => [id, { runtimeMinutes: 90, rating: { averageRating: 6, numVotes: 10 } }])
    );

  it("gives every requested Title an entry even when TMDB fails for some, and never shifts the others", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const ports: EnrichmentPorts = {
      imdbId: async ({ id }) => {
        if (id === 2) throw new Error("TMDB down");
        return id === 3 ? null : `tt000000${id}`;
      },
      imdbStats: async (ids) => stats(ids),
    };

    const result = await createEnricher(ports)([
      { id: 1, mediaType: "movie" },
      { id: 2, mediaType: "movie" },
      { id: 3, mediaType: "movie" },
      { id: 4, mediaType: "movie" },
    ]);

    expect(Object.keys(result)).toEqual(["movie:1", "movie:2", "movie:3", "movie:4"]);
    expect(result["movie:1"].imdbId).toBe("tt0000001");
    expect(result["movie:2"]).toEqual({ imdbId: null, runtimeMinutes: null, rating: null });
    expect(result["movie:3"]).toEqual({ imdbId: null, runtimeMinutes: null, rating: null });
    expect(result["movie:4"].runtimeMinutes).toBe(90);
    expect(log).toHaveBeenCalledOnce();
    log.mockRestore();
  });

  it("looks each distinct Title and IMDb id up once, in one stats query", async () => {
    const imdbId = vi.fn(async () => "tt0000001");
    const imdbStats = vi.fn(async (ids: string[]) => stats(ids));

    const result = await createEnricher({ imdbId, imdbStats })([
      { id: 1, mediaType: "movie" },
      { id: 1, mediaType: "movie" },
      { id: 1, mediaType: "tv" },
    ]);

    expect(imdbId).toHaveBeenCalledTimes(2);
    expect(imdbStats).toHaveBeenCalledOnce();
    expect(imdbStats).toHaveBeenCalledWith(["tt0000001"]);
    expect(Object.keys(result)).toEqual(["movie:1", "tv:1"]);
  });

  it("ignores IMDb ids that are not in tt-digits form", async () => {
    const imdbStats = vi.fn(async (ids: string[]) => stats(ids));

    const result = await createEnricher({ imdbId: async () => "nm123", imdbStats })([
      { id: 1, mediaType: "tv" },
    ]);

    expect(result["tv:1"].imdbId).toBeNull();
    expect(imdbStats).not.toHaveBeenCalled();
  });

  it("throws when the database fails, since nothing can be said about any Title", async () => {
    const ports: EnrichmentPorts = {
      imdbId: async () => "tt0000001",
      imdbStats: async () => {
        throw new Error("db down");
      },
    };

    await expect(createEnricher(ports)([{ id: 1, mediaType: "movie" }])).rejects.toThrow("db down");
  });

  it("returns an empty result for no Titles without calling a port", async () => {
    const ports = { imdbId: vi.fn(), imdbStats: vi.fn() };

    expect(await createEnricher(ports)([])).toEqual({});
    expect(ports.imdbId).not.toHaveBeenCalled();
    expect(ports.imdbStats).not.toHaveBeenCalled();
  });
});

describe("cardEnrichment", () => {
  it("maps an enrichment to the props the media cards take", () => {
    expect(
      cardEnrichment({
        imdbId: "tt1",
        runtimeMinutes: 100,
        rating: { averageRating: 7.5, numVotes: 20 },
      })
    ).toEqual({
      runtime: { tconst: "tt1", title_type: null, primary_title: null, runtime_minutes: 100 },
      rating: { tconst: "tt1", averageRating: 7.5, numVotes: 20 },
    });
  });

  it("gives the cards nothing for a Title without an IMDb id", () => {
    expect(cardEnrichment({ imdbId: null, runtimeMinutes: null, rating: null })).toEqual({});
    expect(cardEnrichment(undefined)).toEqual({});
  });
});
