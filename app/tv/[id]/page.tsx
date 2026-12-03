"use client";

import { MediaDetailPage } from "@/components/MediaDetailPage";
import { useMediaDetails } from "@/lib/media-details-hooks";
import { getFilteredGenres, getFormattedRuntime } from "@/lib/media-utils";
import { use, useMemo } from "react";
import { useGenres, useVideos } from "@/lib/tmdb/hooks";
import { useTitleEnrichment } from "@/lib/title-enrichment/hooks";
import { titleKey, type TitleRef } from "@/lib/title-enrichment/types";

/**
 * TVDetailPage - Displays detailed information for a TV show, including genres, trailer, and watch providers.
 *
 * @param params - Promise resolving to route parameters, expected to contain TV show id.
 * @returns MediaDetailPage with TV show details, or loading/error/fallback UI.
 */
export default function TVDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const tvId = Number(id);

  const { data: tvGenres, isLoading: genresLoading, error: genresError } = useGenres("tv");
  const {
    data: details,
    isLoading: detailsLoading,
    error: detailsError,
  } = useMediaDetails(tvId, "tv");

  const {
    data: tvVideosResp,
    isLoading: videosLoading,
    error: videosError,
  } = useVideos("tv", tvId);

  const titles = useMemo<TitleRef[]>(() => (tvId ? [{ id: tvId, mediaType: "tv" }] : []), [tvId]);
  const {
    data: enrichment,
    isLoading: enrichmentLoading,
    error: enrichmentError,
  } = useTitleEnrichment(titles);
  const titleEnrichment = enrichment[titleKey({ id: tvId, mediaType: "tv" })];
  const imdbRatingNumber = titleEnrichment?.rating?.averageRating;
  const imdbVotes = titleEnrichment?.rating?.numVotes ?? undefined;
  const runtimeMins = titleEnrichment?.runtimeMinutes ?? null;
  const formattedRuntime = getFormattedRuntime(runtimeMins);
  if (!tvId || detailsLoading || genresLoading || videosLoading || enrichmentLoading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  if (detailsError || genresError || videosError || enrichmentError) {
    return (
      <div className="text-red-500 text-center py-8">
        Error:{" "}
        {detailsError?.message ||
          genresError?.message ||
          videosError?.message ||
          enrichmentError?.message}
      </div>
    );
  }

  if (!details) {
    return <div className="text-gray-500 text-center py-8">Media details not found.</div>;
  }

  const title: string = details.type === "tv" ? details.name : details.title;

  const trailer = Array.isArray(tvVideosResp?.results)
    ? tvVideosResp.results.find((v) => v.type === "Trailer" && v.site === "YouTube")
    : undefined;

  const filteredGenres = getFilteredGenres(details.genres, tvGenres);

  return (
    <MediaDetailPage
      id={tvId}
      type="tv"
      title={title}
      overview={details.overview}
      backdropPath={details.backdrop_path}
      posterPath={details.poster_path || ""}
      genres={filteredGenres}
      trailer={trailer}
      runtimeMins={formattedRuntime}
      imdbRating={imdbRatingNumber}
      imdbVotes={imdbVotes}
    />
  );
}
