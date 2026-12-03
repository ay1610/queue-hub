/**
 * TMDB Video API types
 * Consolidated location for all video-related type definitions
 */

/**
 * Represents a video (trailer, teaser, etc.) from TMDB
 */
export interface TMDBVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  published_at: string;
}

/**
 * Response structure for TMDB videos endpoint
 */
export interface TMDBVideosResponse {
  id: number;
  results: TMDBVideo[];
}
