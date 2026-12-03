"use client";

import { useMemo } from "react";
import { queryOptions, useQueries, type QueryObserverResult } from "@tanstack/react-query";
import { TMDB_CACHE } from "@/lib/cache-config";
import { titleKey, type EnrichmentByTitle, type TitleRef } from "./types";

/** Server error from `/api/title-enrichment`. Carries the server's own code and status. */
export class TitleEnrichmentApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number,
    public timestamp: string
  ) {
    super(message);
    this.name = "TitleEnrichmentApiError";
  }
}

async function fetchEnrichment(titles: TitleRef[]): Promise<EnrichmentByTitle> {
  const response = await fetch("/api/title-enrichment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ titles }),
  });

  if (!response.ok) {
    // Only the body parse may fail here, so the server's code is never swallowed.
    const body: { error?: string; code?: string; timestamp?: string } | null = await response
      .json()
      .catch(() => null);
    throw new TitleEnrichmentApiError(
      body?.error ?? `HTTP ${response.status}: ${response.statusText}`,
      body?.code ?? "UNKNOWN_ERROR",
      response.status,
      body?.timestamp ?? new Date().toISOString()
    );
  }

  const json: { data: EnrichmentByTitle } = await response.json();
  return json.data;
}

/** TMDB trending pages hold 20 Titles, so one batch per page and a new page adds one request. */
const BATCH_SIZE = 20;

const titleEnrichmentKeys = {
  batch: (titles: TitleRef[]) => ["title-enrichment", ...titles.map(titleKey)] as const,
};

function batchQuery(titles: TitleRef[]) {
  return queryOptions({
    queryKey: titleEnrichmentKeys.batch(titles),
    queryFn: () => fetchEnrichment(titles),
    ...TMDB_CACHE.LONG,
    retry: (failureCount: number, error: Error) =>
      error instanceof TitleEnrichmentApiError && error.status < 500 ? false : failureCount < 3,
  });
}

function combine(results: QueryObserverResult<EnrichmentByTitle, Error>[]) {
  return {
    data: Object.assign({}, ...results.map((result) => result.data)) as EnrichmentByTitle,
    isLoading: results.some((result) => result.isLoading),
    error: results.find((result) => result.error)?.error ?? null,
  };
}

/**
 * Enrichment for Titles, keyed by `titleKey`. The one client entry point: trending
 * grids and detail pages both call it. Pass a stable `titles` array (memoize it).
 */
export function useTitleEnrichment(titles: TitleRef[]) {
  const batches = useMemo(() => {
    const result: TitleRef[][] = [];
    for (let i = 0; i < titles.length; i += BATCH_SIZE)
      result.push(titles.slice(i, i + BATCH_SIZE));
    return result;
  }, [titles]);

  return useQueries({ queries: batches.map(batchQuery), combine });
}
