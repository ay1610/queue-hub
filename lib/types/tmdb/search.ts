/**
 * Response from `/search/multi`, with movie-only and TV-only fields optional
 */
export interface DetailedMediaSearchResult {
  page: number;
  results: Array<{
    adult: boolean;
    backdrop_path: string;
    id: number;
    title?: string; // Movie-specific
    name?: string; // TV-specific
    original_title?: string; // Movie-specific
    original_name?: string; // TV-specific
    overview: string;
    poster_path: string;
    media_type: string;
    original_language: string;
    genre_ids: number[];
    popularity: number;
    release_date?: string; // Movie-specific
    first_air_date?: string; // TV-specific
    video?: boolean; // Movie-specific
    vote_average: number;
    vote_count: number;
    origin_country?: string[]; // TV-specific
  }>;
  total_pages: number;
  total_results: number;
}
