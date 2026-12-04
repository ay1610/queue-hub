import "server-only";
import { unstable_cache } from "next/cache";
import { tmdb } from "@/lib/tmdb/adapter";
import { HOUSE_RECOMMENDATIONS } from "@/lib/guest-demo";

export type BenchFrame = { id: number; title: string; poster: string | null };
export type HouseFrame = BenchFrame & { message: string };

const RAIL_LENGTH = 12;

/** This week's trending movies for the front door rail. An empty rail still renders its punched frames. */
async function loadRail(): Promise<BenchFrame[]> {
  try {
    const { results } = await tmdb.movie.trending(1);
    return results.slice(0, RAIL_LENGTH).map((m) => ({ id: m.id, title: m.title, poster: m.poster_path }));
  } catch {
    return [];
  }
}

/** The House account's sample Recommendations, the same ones every new Guest receives. */
async function loadHouse(): Promise<HouseFrame[]> {
  const frames = await Promise.all(
    HOUSE_RECOMMENDATIONS.map(async ({ mediaId, mediaType, message }) => {
      try {
        const item = await tmdb[mediaType].details(mediaId);
        const title = "title" in item ? item.title : item.name;
        return { id: mediaId, title, poster: item.poster_path ?? null, message };
      } catch {
        return null;
      }
    })
  );
  return frames.filter((f): f is HouseFrame => f !== null);
}

/** Cached for an hour: the front door is public and the trending list changes weekly. */
export const loadBench = unstable_cache(
  async () => {
    const [rail, house] = await Promise.all([loadRail(), loadHouse()]);
    return { rail, house };
  },
  ["front-door-bench"],
  { revalidate: 3600 }
);
