"use client";

/**
 * Watch-list membership. The React Query list cache is the only place "is this title in my
 * watch list" lives in the browser, and the server is the only other owner.
 *
 *   useIsInWatchLater(id, type)  -> boolean, true when the cached list holds the title
 *   useToggleWatchLater()        -> toggle(id, type): flips membership, resolves to the new state
 *
 * toggle() owns the ordering. The cache flips at once (optimistic), requests for one title go to
 * the server one at a time in click order, a failure puts the title back, and the list is
 * refetched once nothing is in flight so the cache ends equal to the database.
 */

import { useCallback } from "react";
import {
  useQuery,
  useQueryClient,
  type QueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import type { WatchLaterItem, WatchLaterMediaType, WatchLaterResponse } from "./types/watch-later";
import { WATCH_LATER_CACHE } from "./cache-config";

// Query key factory for watch later functionality
export const watchLaterKeys = {
  all: ["watch-later"] as const,
  lists: () => [...watchLaterKeys.all, "list"] as const,
  list: () => [...watchLaterKeys.lists()] as const,
} as const;

// Reusable query options factory
export function watchLaterListQueryOptions<TData = WatchLaterResponse>(
  options?: Partial<UseQueryOptions<WatchLaterResponse, Error, TData>>
) {
  return {
    queryKey: watchLaterKeys.list(),
    queryFn: async ({ client }): Promise<WatchLaterResponse> => {
      const response = await fetch("/api/watch-later");
      if (!response.ok) {
        throw new Error("Failed to fetch watch later list");
      }
      const list: WatchLaterResponse = await response.json();
      // A list read while a toggle is in flight can predate it (a focus refetch, say). Keep the
      // cache, which holds the click; the refetch after the last toggle settles replaces it.
      if (syncOf(client).inFlight > 0) {
        return client.getQueryData<WatchLaterResponse>(watchLaterKeys.list()) ?? list;
      }
      return list;
    },
    ...WATCH_LATER_CACHE,
    ...options,
  } satisfies UseQueryOptions<WatchLaterResponse, Error, TData>;
}

// Hook to fetch the watch later list (the watch-list page renders it)
export function useWatchLaterList<TData = WatchLaterResponse>(
  options?: Partial<UseQueryOptions<WatchLaterResponse, Error, TData>>
) {
  return useQuery(watchLaterListQueryOptions(options));
}

const isTitle =
  (mediaId: number, mediaType: WatchLaterMediaType) =>
  (item: WatchLaterItem): boolean =>
    item.mediaId === mediaId && item.mediaType === mediaType;

/**
 * Membership: true when the cached list holds the title, undefined while the first load is
 * pending. A failed load reads as false, so a click still reaches toggle() and reports the error.
 */
export function useIsInWatchLater(
  mediaId: number,
  mediaType: WatchLaterMediaType
): boolean | undefined {
  const { data, isPending } = useWatchLaterList({
    select: (response) => response.data.some(isTitle(mediaId, mediaType)),
  });
  if (isPending) return undefined;
  return data ?? false;
}

/** Toggle: `toggle(id, type)` flips the title and resolves to its new membership. */
export function useToggleWatchLater() {
  const queryClient = useQueryClient();
  return useCallback(
    (mediaId: number, mediaType: WatchLaterMediaType) =>
      toggleWatchLater(queryClient, mediaId, mediaType),
    [queryClient]
  );
}

// Per-client ordering state. It holds no membership, only who is waiting on the network.
interface Sync {
  /** Last request per title, so the next click for that title waits for it. */
  tails: Map<string, Promise<void>>;
  /** Requests not yet settled, over all titles. */
  inFlight: number;
}
const syncs = new WeakMap<QueryClient, Sync>();

function syncOf(queryClient: QueryClient): Sync {
  let sync = syncs.get(queryClient);
  if (!sync) {
    sync = { tails: new Map(), inFlight: 0 };
    syncs.set(queryClient, sync);
  }
  return sync;
}

function writeMembership(
  queryClient: QueryClient,
  mediaId: number,
  mediaType: WatchLaterMediaType,
  saved: boolean
) {
  queryClient.setQueryData<WatchLaterResponse>(watchLaterKeys.list(), (old) => {
    if (!old || old.data.some(isTitle(mediaId, mediaType)) === saved) return old;
    return {
      ...old,
      // The server lists newest first.
      data: saved
        ? [{ mediaId, mediaType }, ...old.data]
        : old.data.filter((item) => !isTitle(mediaId, mediaType)(item)),
    };
  });
}

async function send(mediaId: number, mediaType: WatchLaterMediaType, saved: boolean) {
  const response = await fetch("/api/watch-later", {
    method: saved ? "POST" : "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mediaId, mediaType }),
  });
  // A 404 on DELETE means the row is already gone, which is the state we asked for.
  if (!response.ok && !(!saved && response.status === 404)) {
    throw new Error(`Failed to ${saved ? "add item to" : "remove item from"} watch later`);
  }
}

async function toggleWatchLater(
  queryClient: QueryClient,
  mediaId: number,
  mediaType: WatchLaterMediaType
): Promise<boolean> {
  // Decide from a loaded list, and stop any refetch that started before this click from landing
  // over what the click is about to write.
  await queryClient.ensureQueryData(watchLaterListQueryOptions());
  await queryClient.cancelQueries({ queryKey: watchLaterKeys.lists() });

  const current = queryClient.getQueryData<WatchLaterResponse>(watchLaterKeys.list());
  const saved = !current?.data.some(isTitle(mediaId, mediaType));
  writeMembership(queryClient, mediaId, mediaType, saved);

  const sync = syncOf(queryClient);
  const title = `${mediaId}-${mediaType}`;
  sync.inFlight += 1;
  const request = (sync.tails.get(title) ?? Promise.resolve()).then(() =>
    send(mediaId, mediaType, saved)
  );
  const tail = request.then(
    () => undefined,
    () => undefined
  );
  sync.tails.set(title, tail);

  try {
    await request;
    return saved;
  } catch (error) {
    // Put the title back, unless a later click for it is queued: that click owns the cache now.
    if (sync.tails.get(title) === tail) writeMembership(queryClient, mediaId, mediaType, !saved);
    throw error;
  } finally {
    if (sync.tails.get(title) === tail) sync.tails.delete(title);
    sync.inFlight -= 1;
    // One refetch once everything has settled; the cache then equals the database.
    if (sync.inFlight === 0) void queryClient.invalidateQueries({ queryKey: watchLaterKeys.lists() });
  }
}
