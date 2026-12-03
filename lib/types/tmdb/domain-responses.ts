import { TMDBSearchResponse } from "./responses";
import { TMDBMovie, TMDBTVShow } from "./media";

/**
 * Response for trending movies endpoint
 */
export type TrendingMoviesResponse = TMDBSearchResponse<TMDBMovie>;

/**
 * Response for trending TV shows endpoint
 */
export type TrendingTVShowsResponse = TMDBSearchResponse<TMDBTVShow>;
