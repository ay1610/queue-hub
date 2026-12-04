"use client";

import { useMemo } from "react";
import {
  queryOptions,
  useQueries,
  useQueryClient,
  type QueryClient,
  type QueryObserverResult,
} from "@tanstack/react-query";
import { TMDB_CACHE } from "@/lib/cache-config";
import { titleKey, type EnrichmentByTitle, type TitleEnrichment, type TitleRef } from "./types";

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

/** The route takes at most 50; 20 matches a TMDB page, so a new trending page costs one request. */
const BATCH_SIZE = 20;

const titleEnrichmentKeys = {
  all: ["title-enrichment"] as const,
  batches: ["title-enrichment", "batch"] as const,
  batch: (titles: TitleRef[]) => [...titleEnrichmentKeys.batches, ...titles.map(titleKey)] as const,
  title: (title: TitleRef) => [...titleEnrichmentKeys.all, "title", titleKey(title)] as const,
};

/**
 * A batch writes each Title's result to its own cache entry. Batches are formed only from Titles
 * that have no entry yet, so a list that grows (infinite scroll) or remounts never asks twice.
 */
function batchQuery(queryClient: QueryClient, titles: TitleRef[]) {
  return queryOptions({
    queryKey: titleEnrichmentKeys.batch(titles),
    queryFn: async () => {
      const data = await fetchEnrichment(titles);
      // Per-Title entries have no observer, so give them the batch's lifetime explicitly.
      queryClient.setQueryDefaults([...titleEnrichmentKeys.all, "title"], TMDB_CACHE.LONG);
      for (const title of titles) {
        const entry = data[titleKey(title)];
        if (entry) queryClient.setQueryData(titleEnrichmentKeys.title(title), entry);
      }
      return data;
    },
    ...TMDB_CACHE.LONG,
    retry: (failureCount: number, error: Error) =>
      error instanceof TitleEnrichmentApiError && error.status < 500 ? false : failureCount < 3,
  });
}

function cachedEnrichment(queryClient: QueryClient, title: TitleRef) {
  return queryClient.getQueryData<TitleEnrichment>(titleEnrichmentKeys.title(title));
}

/** Titles in a batch request that is still in flight, so a re-render doesn't ask for them again. */
function inFlightBatches(queryClient: QueryClient): Map<string, TitleRef[]> {
  const batches = new Map<string, TitleRef[]>();
  for (const query of queryClient.getQueryCache().findAll({ queryKey: titleEnrichmentKeys.batches })) {
    if (query.state.status !== "pending") continue;
    const keys = query.queryKey.slice(titleEnrichmentKeys.batches.length) as string[];
    batches.set(JSON.stringify(query.queryKey), keys.map(parseTitleKey));
  }
  return batches;
}

function parseTitleKey(key: string): TitleRef {
  const [mediaType, id] = key.split(":");
  return { mediaType: mediaType as TitleRef["mediaType"], id: Number(id) };
}

function planBatches(queryClient: QueryClient, titles: TitleRef[]): TitleRef[][] {
  const wanted = new Set(titles.map(titleKey));
  const plan: TitleRef[][] = [];
  const covered = new Set<string>();
  for (const batch of inFlightBatches(queryClient).values()) {
    if (!batch.some((title) => wanted.has(titleKey(title)))) continue;
    plan.push(batch);
    for (const title of batch) covered.add(titleKey(title));
  }
  const missing = titles.filter(
    (title) => !covered.has(titleKey(title)) && !cachedEnrichment(queryClient, title)
  );
  for (let i = 0; i < missing.length; i += BATCH_SIZE) plan.push(missing.slice(i, i + BATCH_SIZE));
  return plan;
}

/**
 * Enrichment for Titles, keyed by `titleKey`. The one client entry point: trending
 * grids and detail pages both call it. Pass a stable `titles` array (memoize it).
 */
export function useTitleEnrichment(titles: TitleRef[]) {
  const queryClient = useQueryClient();
  const batches = useMemo(() => planBatches(queryClient, titles), [queryClient, titles]);

  return useQueries({
    queries: batches.map((batch) => batchQuery(queryClient, batch)),
    // Every finished batch has already written its Titles' entries, so read those.
    combine: (results: QueryObserverResult<EnrichmentByTitle, Error>[]) => {
      const data: EnrichmentByTitle = {};
      for (const title of titles) {
        const entry = cachedEnrichment(queryClient, title);
        if (entry) data[titleKey(title)] = entry;
      }
      return {
        data,
        isLoading: results.some((result) => result.isLoading),
        error: results.find((result) => result.error)?.error ?? null,
      };
    },
  });
}

