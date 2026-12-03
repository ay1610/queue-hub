/**
 * Base response structure for TMDB API paginated results
 */
export interface TMDBBaseResponse {
  page: number;
  total_pages: number;
  total_results: number;
}

/**
 * Common properties shared between movies and TV shows
 */
export interface TMDBMediaBase {
  id: number;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  popularity: number;
  adult: boolean;
  original_language: string;
  genre_ids: number[];
  type: "movie" | "tv"; // Added for compatibility
}
