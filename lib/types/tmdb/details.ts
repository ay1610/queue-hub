import type {
  TMDBGenre,
  TMDBProductionCompany,
  TMDBProductionCountry,
  TMDBCreatedBy,
} from "./metadata";
import type { WatchProvider, WatchProvidersResponse } from "./watch-providers";

/**
 * Details of a movie or TV show as the detail pages and watch-later lists consume them.
 */
export type MediaDetails = {
  id: number;
  title?: string; // Add for movie compatibility
  name?: string; // Add for TV compatibility
  tagline?: string;
  overview: string;
  genres?: TMDBGenre[];
  production_companies?: TMDBProductionCompany[];
  production_countries?: TMDBProductionCountry[];
  backdrop_path?: string | null;
  poster_path?: string | null;
  vote_average?: number;
  trailer?: string;
  usProviders?: {
    link: string;
    flatrate?: WatchProvider[];
    rent?: WatchProvider[];
    buy?: WatchProvider[];
  } | null;
  watchProviders?: Pick<WatchProvidersResponse, "results">;
  // Add this for TMDB API compatibility
  "watch/providers"?: Pick<WatchProvidersResponse, "results">;
} & (
  | {
      type: "movie";
      title: string;
      original_title: string;
      release_date: string;
      video: boolean;
    }
  | {
      type: "tv";
      name: string;
      original_name: string;
      first_air_date: string;
      last_air_date?: string;
      origin_country: string[];
      number_of_episodes?: number;
      number_of_seasons?: number;
      created_by?: TMDBCreatedBy[];
      episode_run_time?: number[];
    }
);
