export interface TMDBRegion {
  iso_3166_1: string;
  english_name: string;
  native_name: string;
}

/**
 * Response from `/watch/providers/regions`
 */
export interface TMDBRegionsResponse {
  results: TMDBRegion[];
}
