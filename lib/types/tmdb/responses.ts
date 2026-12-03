import { TMDBBaseResponse } from "./base";

/**
 * Generic response structure for search endpoints
 */
export interface TMDBSearchResponse<T> extends TMDBBaseResponse {
  results: T[];
}
