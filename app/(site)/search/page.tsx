"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useMediaSearch } from "@/lib/tmdb/hooks";
import { TitleCard, type TitleCardAction } from "@/components/title-card/TitleCard";
import { SearchResultSkeleton } from "@/components/search/SearchResultSkeleton";
import { RailGutter, RailPage, RailPageHead } from "@/components/rail/Rail";

const SEARCH_ACTIONS: readonly TitleCardAction[] = ["watch-later"];

/**
 * SearchPage component for displaying search results.
 */

function SearchPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get("query") ?? "";
  const { data, error, isLoading } = useMediaSearch(query);
  const totalResults = Array.isArray(data?.results) ? data.results.length : 0;

  if (isLoading) {
    return (
      <RailPage label="Search">
        <RailPageHead title={<>Results for &ldquo;{query}&rdquo;</>} />
        <RailGutter>
          <SearchResultSkeleton />
        </RailGutter>
      </RailPage>
    );
  }

  if (error) {
    return (
      <RailPage label="Search">
        <RailPageHead
          title="Search failed"
          note="Unable to fetch search results. Please try again."
        />
      </RailPage>
    );
  }

  return (
    <RailPage label="Search">
      <RailPageHead
        title={<>Results for &ldquo;{query}&rdquo;</>}
        note={`Found ${totalResults} results`}
      />
      <RailGutter>
        {data?.results?.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {data?.results.map((item) => {
              let mediaType: "movie" | "tv" | undefined;
              if (item.title) {
                mediaType = "movie";
              } else if (item.name) {
                mediaType = "tv";
              }
              if (!mediaType) return null;
              const patchedItem = {
                ...item,
                vote_average: typeof item.vote_average === "number" ? item.vote_average : 0,
              };
              return (
                <TitleCard
                  key={item.id}
                  title={patchedItem}
                  mediaType={mediaType}
                  actions={SEARCH_ACTIONS}
                />
              );
            })}
          </div>
        ) : (
          <div className="py-12">
            {query.length > 0 ? (
              <>
                <p className="text-muted-foreground text-lg">
                  No results found for &ldquo;{query}&rdquo;
                </p>
                <p className="text-muted-foreground text-sm mt-2">
                  Try searching with different keywords
                </p>
              </>
            ) : (
              <p className="text-muted-foreground text-lg">Start searching to see results.</p>
            )}
          </div>
        )}
      </RailGutter>
    </RailPage>
  );
}

export default function SearchPageWrapper() {
  return (
    <Suspense fallback={<SearchResultSkeleton />}>
      <SearchPage />
    </Suspense>
  );
}
