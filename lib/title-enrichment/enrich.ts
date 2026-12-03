/**
 * The one module that enriches Titles with their IMDb id, runtime and rating.
 *
 *   const enrichment = await enrichTitles([{ id: 550, mediaType: "movie" }]);
 *   enrichment[titleKey({ id: 550, mediaType: "movie" })].runtimeMinutes;
 *
 * Server only. It owns the whole waterfall (TMDB external id, then one query each
 * for runtime and rating), so no caller orders the steps. Server pages call it
 * directly. The browser reaches it through `/api/title-enrichment`.
 *
 * Every requested Title gets an entry, keyed by `titleKey`. A Title whose IMDb id
 * TMDB cannot supply gets nulls, and the failure is logged. A database failure
 * throws, because nothing can be said about any Title then.
 */

import { defaultPorts, type EnrichmentPorts } from "./ports";
import { titleKey, type EnrichmentByTitle, type TitleRef } from "./types";

const IMDB_ID = /^tt\d+$/;

export function createEnricher(ports: EnrichmentPorts) {
  return async function enrichTitles(titles: TitleRef[]): Promise<EnrichmentByTitle> {
    const unique = new Map(titles.map((title) => [titleKey(title), title]));

    const imdbIds = new Map(
      await Promise.all(
        [...unique].map(async ([key, title]): Promise<[string, string | null]> => {
          try {
            const imdbId = await ports.imdbId(title);
            return [key, imdbId && IMDB_ID.test(imdbId) ? imdbId : null];
          } catch (error) {
            console.error(`Title enrichment: no IMDb id for ${key}:`, error);
            return [key, null];
          }
        })
      )
    );

    const known = [...new Set([...imdbIds.values()].filter((id): id is string => id !== null))];
    const stats = known.length ? await ports.imdbStats(known) : new Map();

    const enrichment: EnrichmentByTitle = {};
    for (const [key, imdbId] of imdbIds) {
      const found = imdbId ? stats.get(imdbId) : undefined;
      enrichment[key] = {
        imdbId,
        runtimeMinutes: found?.runtimeMinutes ?? null,
        rating: found?.rating ?? null,
      };
    }
    return enrichment;
  };
}

export const enrichTitles = createEnricher(defaultPorts);
