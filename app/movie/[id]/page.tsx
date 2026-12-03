"use client";

import { MediaDetailPage } from "@/components/MediaDetailPage";
import { useMediaDetails } from "@/lib/media-details-hooks";
import { useVideos } from "@/lib/tmdb/hooks";
import { useTitleEnrichment } from "@/lib/title-enrichment/hooks";
import { titleKey, type TitleRef } from "@/lib/title-enrichment/types";
import type { TMDBVideo } from "@/lib/types/tmdb/videos";
import { use, useMemo } from "react";
import { getFormattedRuntime } from "@/lib/media-utils";

/**
 * MovieDetailPageWrapper - Displays detailed information for a movie, including genres, trailer, and watch providers.
 *
 * @param props - Object containing params, a Promise resolving to route parameters (expects movie id).
 * @returns MediaDetailPage with movie details, or loading/error/fallback UI.
 */
export default function MovieDetailPageWrapper({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const movieId = Number(id);

  const {
    data: movie,
    isLoading: movieLoading,
    error: movieError,
  } = useMediaDetails(movieId, "movie");
  const {
    data: videosResp,
    isLoading: videosLoading,
    error: videosError,
  } = useVideos("movie", movieId);

  const titles = useMemo<TitleRef[]>(
    () => (movieId ? [{ id: movieId, mediaType: "movie" }] : []),
    [movieId]
  );
  const {
    data: enrichment,
    isLoading: enrichmentLoading,
    error: enrichmentError,
  } = useTitleEnrichment(titles);
  const runtimeMins =
    enrichment[titleKey({ id: movieId, mediaType: "movie" })]?.runtimeMinutes ?? null;
  const formattedRuntime = getFormattedRuntime(runtimeMins);
  // Loading state
  if (movieLoading || videosLoading || enrichmentLoading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  // Error state: combine all errors
  if (movieError || videosError || enrichmentError) {
    return (
      <div className="text-red-500 text-center py-8">
        Error:{" "}
        {movieError?.message || videosError?.message || enrichmentError?.message || "Unknown error"}
      </div>
    );
  }

  // Defensive: If movie details are missing, show fallback
  if (!movie) {
    return <div className="text-gray-500 text-center py-8">Movie details not found.</div>;
  }

  // Defensive: Type-check videos response before accessing
  const trailer: TMDBVideo | undefined = Array.isArray(videosResp?.results)
    ? videosResp.results.find((v) => v.site === "YouTube" && v.type === "Trailer")
    : undefined;

  // Render main detail page
  return (
    <MediaDetailPage
      id={movieId}
      title={movie.title ?? "Untitled"}
      type="movie"
      tagline={movie.tagline ?? ""}
      overview={movie.overview ?? ""}
      backdropPath={movie.backdrop_path ?? ""}
      posterPath={movie.poster_path ?? ""}
      genres={Array.isArray(movie.genres) ? movie.genres : []}
      trailer={trailer}
      runtimeMins={formattedRuntime}
    />
  );
}
