"use client";

/**
 * The one module behind the movie and TV detail pages.
 *
 *   const state = useTitleDetail({ id: 550, mediaType: "movie" });
 *   if (state.status === "ready") state.detail.title; // "Fight Club"
 *
 * It composes the details query, the videos query, Title enrichment and the region's watch
 * providers, and answers with one state. Callers never see a query result, an API envelope or
 * the trailer rule. The queries start together: nothing waits on another.
 *
 * The state resolves in this order. An id that cannot name a Title, or that TMDB does not know,
 * is `not-found` at once. Otherwise any query still working is `loading`, then any failure is
 * `error`, and only a complete Title is `ready`.
 */

import { useMemo } from "react";
import { useMediaDetails } from "@/lib/media-details-hooks";
import { useRegionStore } from "@/lib/stores/region-store";
import { useVideos } from "@/lib/tmdb/hooks";
import { useTitleEnrichment } from "@/lib/title-enrichment/hooks";
import { titleKey, type TitleRef } from "@/lib/title-enrichment/types";
import { getFormattedRuntime } from "@/lib/media-utils";
import { TMDBNotFoundError } from "@/lib/types/tmdb";
import type { TitleDetailState } from "./types";

export function useTitleDetail({ id, mediaType }: TitleRef): TitleDetailState {
  const valid = Number.isInteger(id) && id > 0;
  const regionCode = useRegionStore((store) => store.regionInfo?.iso_3166_1 ?? "US");

  const details = useMediaDetails(id, mediaType, { enabled: valid });
  // `useVideos` stays idle for id 0, so an invalid id costs no request.
  const videos = useVideos(mediaType, valid ? id : 0);
  const titles = useMemo<TitleRef[]>(
    () => (valid ? [{ id, mediaType }] : []),
    [valid, id, mediaType]
  );
  const enrichment = useTitleEnrichment(titles);

  if (!valid || details.error instanceof TMDBNotFoundError) return { status: "not-found" };
  if (details.isPending || videos.isPending || enrichment.isLoading) return { status: "loading" };
  const error = details.error ?? videos.error ?? enrichment.error;
  if (error) return { status: "error", message: error.message };

  const enriched = enrichment.data[titleKey({ id, mediaType })];
  const info = details.data!;
  return {
    status: "ready",
    detail: {
      id,
      mediaType,
      title: (info.type === "tv" ? info.name : info.title) || "Untitled",
      tagline: info.tagline ?? "",
      overview: info.overview ?? "",
      backdropPath: info.backdrop_path ?? null,
      posterPath: info.poster_path ?? null,
      genres: info.genres ?? [],
      trailer: videos.data?.results?.find((v) => v.site === "YouTube" && v.type === "Trailer"),
      runtime: getFormattedRuntime(enriched?.runtimeMinutes ?? null),
      rating: enriched?.rating ?? null,
      providers: info["watch/providers"]?.results?.[regionCode] ?? null,
    },
  };
}
