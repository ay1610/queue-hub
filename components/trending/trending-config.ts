import type { MediaType } from "@/lib/tmdb/adapter";

/** What differs between the movie and TV trending feeds. Everything else is shared. */
export const TRENDING = {
  movie: {
    heading: "Trending Movies",
    plural: "movies",
    feedPath: "/trending/movies",
  },
  tv: {
    heading: "Trending TV Shows",
    plural: "TV shows",
    feedPath: "/trending/tv-server",
  },
} as const satisfies Record<MediaType, object>;
