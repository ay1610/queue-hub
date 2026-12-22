"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";

import { RailGutter, RailPage, RailSection } from "@/components/rail/Rail";
import { TitleCard } from "@/components/title-card/TitleCard";
import { MediaHero } from "@/components/shared/MediaHero";
import { getMediaTitle } from "@/lib/media-utils";
import { useTitleEnrichment } from "@/lib/title-enrichment/hooks";
import { titleKey, type TitleRef } from "@/lib/title-enrichment/types";
import type { MediaType } from "@/lib/tmdb/adapter";
import { useInfiniteTrending } from "@/lib/tmdb/hooks";
import type { TMDBMovie, TMDBTVShow } from "@/lib/types/tmdb";
import {
  CARD_CELL_PADDING_DESKTOP,
  CARD_CELL_PADDING_MOBILE,
  CARD_ROW_GAP_DESKTOP,
  CARD_ROW_GAP_MOBILE,
  estimateCardHeight,
} from "@/lib/ui/layout";
import { getRandomItems } from "@/lib/utils";

import { TRENDING } from "./trending-config";
import { TrendingSkeleton } from "./TrendingSkeleton";

/** What the server and the first client render both assume, so hydration always matches. */
const SERVER_CARDS_PER_ROW = 4;

function cardsPerRowFor(width: number) {
  if (width >= 1280) return 5;
  if (width >= 1024) return 4;
  if (width >= 640) return 3;
  return 2;
}

function subscribeToResize(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

/** Cards per row for the current window. Three or more cards per row means a desktop-sized window. */
function useCardsPerRow() {
  return useSyncExternalStore(
    subscribeToResize,
    () => cardsPerRowFor(window.innerWidth),
    () => SERVER_CARDS_PER_ROW
  );
}

type Trending = TMDBMovie | TMDBTVShow;

/**
 * The trending feed for one media type: a hero for a random title, then a virtualized
 * grid of cards that loads the next page as you scroll. Each page of cards gets one
 * enrichment request. The server page seeds the same query through `trendingInfiniteOptions`.
 */
export function TrendingFeed({ mediaType }: { mediaType: MediaType }) {
  const copy = TRENDING[mediaType];
  const [hero, setHero] = useState<Trending | null>(null);
  const cardsPerRow = useCardsPerRow();
  const isDesktop = cardsPerRow >= 3;

  const { data, error, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteTrending(mediaType);

  const items: Trending[] = useMemo(
    () => data?.pages.flatMap((page) => page.results) ?? [],
    [data]
  );

  const titles: TitleRef[] = useMemo(
    () => items.map((item) => ({ id: item.id, mediaType })),
    [items, mediaType]
  );
  const { data: enrichment } = useTitleEnrichment(titles);

  useEffect(() => {
    const firstPage = data?.pages[0]?.results;
    if (firstPage?.length && !hero) {
      const [random] = getRandomItems<Trending>(firstPage, 1);
      // Random, so it must run after hydration or the server and client heroes differ.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHero(random);
    }
  }, [data, hero]);

  // The grid's width sets the column width, which sets the poster and so the row height.
  const gridRef = useRef<HTMLDivElement>(null);
  const [gridWidth, setGridWidth] = useState(0);
  const hasGrid = items.length > 0;
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const update = () => setGridWidth(grid.clientWidth);
    update();
    const watcher = new ResizeObserver(update);
    watcher.observe(grid);
    return () => watcher.disconnect();
  }, [hasGrid]);
  const cellWidth = gridWidth / cardsPerRow;

  const rowGap = isDesktop ? CARD_ROW_GAP_DESKTOP : CARD_ROW_GAP_MOBILE;
  const virtualizer = useWindowVirtualizer({
    count: items.length,
    estimateSize: () => estimateCardHeight(cellWidth, isDesktop),
    overscan: 5,
    gap: rowGap,
    lanes: cardsPerRow,
  });

  // Row height follows the column width, so drop cached sizes when it changes.
  useEffect(() => {
    virtualizer.measure();
  }, [virtualizer, cellWidth, isDesktop]);

  const virtualItems = virtualizer.getVirtualItems();

  // Infinite scroll: fetch the next page when the last rendered item nears the end.
  useEffect(() => {
    if (!virtualItems.length || !hasNextPage || isFetchingNextPage) return;
    const lastItem = virtualItems[virtualItems.length - 1];
    if (lastItem.index >= items.length - 1 - cardsPerRow * 2) {
      fetchNextPage();
    }
  }, [hasNextPage, fetchNextPage, items.length, isFetchingNextPage, virtualItems, cardsPerRow]);

  if (isLoading) return <TrendingSkeleton mediaType={mediaType} />;

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-lg text-bench-error">Failed to load trending {copy.plural}</div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-lg text-bench-muted">No trending {copy.plural} found</div>
      </div>
    );
  }

  return (
    <RailPage label={copy.heading}>
      {hero && (
        <div className="mb-8">
          <MediaHero
            title={getMediaTitle(hero)}
            overview={hero.overview}
            backdropPath={hero.backdrop_path || ""}
            detailsLink={`/${mediaType}/${hero.id}`}
          />
        </div>
      )}
      <RailSection id={`feed-${mediaType}`} title={copy.heading}>
        <RailGutter>
          <div
            ref={gridRef}
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {virtualItems.map((virtualItem) => {
              const item = items[virtualItem.index];
              return (
                <div
                  key={virtualItem.key}
                  ref={virtualizer.measureElement}
                  data-index={virtualItem.index}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${(virtualItem.lane * 100) / cardsPerRow}%`,
                    width: `${100 / cardsPerRow}%`,
                  height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`,
                    padding: isDesktop ? CARD_CELL_PADDING_DESKTOP : CARD_CELL_PADDING_MOBILE,
                  }}
                >
                  <TitleCard
                    title={item}
                    mediaType={mediaType}
                    enrichment={enrichment[titleKey({ id: item.id, mediaType })]}
                  />
                </div>
              );
            })}
          </div>
          {isFetchingNextPage && (
            <div className="text-center col-span-full py-4 text-bench-muted">Loading more...</div>
          )}
        </RailGutter>
      </RailSection>
    </RailPage>
  );
}
