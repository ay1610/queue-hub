import type { MediaType } from "@/lib/tmdb/adapter";

/** What differs between the movie and TV trending feeds. Everything else is shared. */
export const TRENDING = {
  movie: {
    heading: "Trending Movies",
    plural: "movies",
    feedPath: "/trending/movies",
    homeSectionMargin: "mt-8",
  },
  tv: {
    heading: "Trending TV Shows",
    plural: "TV shows",
    feedPath: "/trending/tv-server",
    homeSectionMargin: "mt-12",
  },
} as const satisfies Record<MediaType, object>;
