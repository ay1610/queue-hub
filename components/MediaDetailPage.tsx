"use client";

import { MediaBackdrop } from "@/components/MediaBackdrop";
import { useTitleDetail } from "@/lib/title-detail/hooks";
import type { TitleRef } from "@/lib/title-enrichment/types";
import { MediaLayout } from "./media-detail/MediaLayout";
import { MediaPoster } from "./media-detail/MediaPoster";
import { MediaContent } from "./media-detail/MediaContent";
import { MediaWhereToWatch } from "./media-where-to-watch/MediaWhereToWatch";

const NOT_FOUND_TEXT = {
  movie: "Movie not found.",
  tv: "TV show not found.",
} as const;

/**
 * The detail page for one movie or TV show. It asks the Title detail module for the Title
 * and renders its one state: loading, not found, error, or the Title.
 */
export function MediaDetailPage({ id, mediaType }: TitleRef) {
  const state = useTitleDetail({ id, mediaType });

  switch (state.status) {
    case "loading":
      return <div className="flex items-center justify-center h-64">Loading...</div>;
    case "not-found":
      return <div className="text-gray-500 text-center py-8">{NOT_FOUND_TEXT[mediaType]}</div>;
    case "error":
      return <div className="text-red-500 text-center py-8">Error: {state.message}</div>;
  }

  const { detail } = state;
  return (
    <>
      <MediaLayout
        backdrop={
          detail.backdropPath && (
            <MediaBackdrop
              src={`https://image.tmdb.org/t/p/original${detail.backdropPath}`}
              alt={detail.title}
            />
          )
        }
      >
        <MediaPoster path={detail.posterPath} alt={detail.title} />
        <MediaContent detail={detail} />
      </MediaLayout>

      {/* Where to Watch Section - Moved below the main content */}
      <div className="mt-8 sm:mt-12 pb-8 max-w-5xl mx-auto px-4">
        <h2 className="text-2xl font-semibold mb-4 text-zinc-800 dark:text-gray-100">Where to Watch</h2>
        <div className="bg-white/90 dark:bg-zinc-900/90 rounded-lg shadow-lg p-4 sm:p-6">
          <MediaWhereToWatch providers={detail.providers} />
        </div>
      </div>
    </>
  );
}
