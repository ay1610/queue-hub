import prisma from "@/lib/prisma";
import { tmdb } from "@/lib/tmdb/adapter";
import type { TitleRating, TitleRef } from "./types";

/** IMDb facts about one Title, read from the Postgres tables loaded from the IMDb datasets. */
export interface ImdbStats {
  runtimeMinutes: number | null;
  rating: TitleRating | null;
}

/** What the enrichment module needs from the outside: TMDB for the IMDb id, Postgres for the rest. */
export interface EnrichmentPorts {
  /** The IMDb id TMDB holds for a Title, or `null`. Throws when TMDB fails. */
  imdbId(title: TitleRef): Promise<string | null>;
  /** Runtime and rating for IMDb ids, keyed by IMDb id. Ids with no data are absent. */
  imdbStats(imdbIds: string[]): Promise<Map<string, ImdbStats>>;
}

export const defaultPorts: EnrichmentPorts = {
  async imdbId({ id, mediaType }) {
    const externalIds = await tmdb[mediaType].externalIds(id);
    return externalIds.imdb_id || null;
  },

  async imdbStats(imdbIds) {
    const [runtimes, ratings] = await Promise.all([
      prisma.runtime_data.findMany({
        where: { tconst: { in: imdbIds } },
        select: { tconst: true, runtime_minutes: true },
      }),
      prisma.title_ratings.findMany({ where: { tconst: { in: imdbIds } } }),
    ]);

    const stats = new Map<string, ImdbStats>();
    const entry = (tconst: string) => {
      let existing = stats.get(tconst);
      if (!existing) {
        existing = { runtimeMinutes: null, rating: null };
        stats.set(tconst, existing);
      }
      return existing;
    };
    for (const row of runtimes) entry(row.tconst).runtimeMinutes = row.runtime_minutes;
    for (const row of ratings) {
      if (row.average_rating !== null) {
        entry(row.tconst).rating = { averageRating: row.average_rating, numVotes: row.num_votes };
      }
    }
    return stats;
  },
};
