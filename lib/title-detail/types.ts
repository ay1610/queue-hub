/**
 * What the movie and TV detail pages render. These types are safe to import in the browser.
 * The hook that builds them is `./hooks`.
 */

import type { TMDBGenre, TMDBVideo, WatchProviderOptions } from "@/lib/types/tmdb";
import type { TitleRating, TitleRef } from "@/lib/title-enrichment/types";

/** A Title, ready to render. Every field a page shows is here, in display form. */
export interface TitleDetail extends TitleRef {
  title: string;
  tagline: string;
  overview: string;
  backdropPath: string | null;
  posterPath: string | null;
  genres: TMDBGenre[];
  /** The first YouTube trailer, if TMDB lists one. */
  trailer: TMDBVideo | undefined;
  /** Display text such as "2h 19m", or "N/A" when no runtime is known. */
  runtime: string;
  /** IMDb rating, or `null` when Queue Hub has none for the Title. */
  rating: TitleRating | null;
  /** Where to watch in the selected region. `null` when the region has no providers. */
  providers: WatchProviderOptions | null;
}

/**
 * The one state of a detail page. `not-found` covers an id TMDB does not know and an id that
 * is not a positive integer. `error` carries the first failure's message.
 */
export type TitleDetailState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error"; message: string }
  | { status: "ready"; detail: TitleDetail };
