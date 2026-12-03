/**
 * Title enrichment: what Queue Hub knows about a Title beyond TMDB's own fields.
 * These types are safe to import in the browser. The server module is `./enrich`,
 * the client hook is `./hooks`.
 */

import type { MediaType } from "@/lib/tmdb/adapter";

/** A Title is identified by its media type and TMDB id. A bare id collides across movies and TV. */
export interface TitleRef {
  id: number;
  mediaType: MediaType;
}

/** The one rating shape. IMDb's average and vote count from the `title_ratings` table. */
export interface TitleRating {
  averageRating: number;
  numVotes: number | null;
}

/** Everything a Title gets enriched with. Missing data is `null`, never absent. */
export interface TitleEnrichment {
  imdbId: string | null;
  runtimeMinutes: number | null;
  rating: TitleRating | null;
}

/** Enrichment keyed by `titleKey`. Never aligned to the input by array index. */
export type EnrichmentByTitle = Record<string, TitleEnrichment>;

export const titleKey = (title: TitleRef): string => `${title.mediaType}:${title.id}`;

/** Largest batch the route accepts. TMDB pages hold 20 Titles. */
export const MAX_TITLES_PER_REQUEST = 50;

/**
 * The runtime and rating props the media cards take today, built from an enrichment.
 * Cards keep this older shape until their own cleanup, so the mapping lives here once.
 */
export function cardEnrichment(enrichment: TitleEnrichment | undefined) {
  const tconst = enrichment?.imdbId;
  if (!enrichment || !tconst) return {};
  return {
    runtime:
      enrichment.runtimeMinutes === null
        ? undefined
        : {
            tconst,
            title_type: null,
            primary_title: null,
            runtime_minutes: enrichment.runtimeMinutes,
          },
    rating: enrichment.rating
      ? {
          tconst,
          averageRating: enrichment.rating.averageRating,
          numVotes: enrichment.rating.numVotes,
        }
      : undefined,
  };
}
