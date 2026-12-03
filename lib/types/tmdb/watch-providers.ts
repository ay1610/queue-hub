/**
 * A streaming, rental or purchase provider (Netflix, Apple TV, ...)
 */
export interface WatchProvider {
  /** @example "/9A1JSVmSxsyaBK4SUFsYVqbAYfW.jpg" */
  logo_path: string;
  provider_id: number;
  /** @example "Netflix" */
  provider_name: string;
  /** Priority for display order */
  display_priority: number;
}

/**
 * Providers available in one region, grouped by how the title is offered
 */
export interface WatchProviderOptions {
  /** Link to view all provider options on TMDB */
  link: string;
  flatrate?: WatchProvider[];
  rent?: WatchProvider[];
  buy?: WatchProvider[];
  free?: WatchProvider[];
  ads?: WatchProvider[];
}

/**
 * Response from `/{movie|tv}/{id}/watch/providers`
 */
export interface WatchProvidersResponse {
  id: number;
  /**
   * Keyed by ISO 3166-1 country code
   * @example { "US": { flatrate: [...], rent: [...], buy: [...] } }
   */
  results: Record<string, WatchProviderOptions>;
}
