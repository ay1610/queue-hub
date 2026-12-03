"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";

import { InteractiveMediaCard } from "@/components/media-card/MediaCardWithActionButtons";
import { MediaHero } from "@/components/shared/MediaHero";
import { getMediaTitle } from "@/lib/media-utils";
import { useTitleEnrichment } from "@/lib/title-enrichment/hooks";
import { cardEnrichment, titleKey, type TitleRef } from "@/lib/title-enrichment/types";
import type { MediaType } from "@/lib/tmdb/adapter";
import { useInfiniteTrending } from "@/lib/tmdb/hooks";
import type { TMDBMovie, TMDBTVShow } from "@/lib/types/tmdb";
import { CARD_ROW_GAP_DESKTOP, CARD_ROW_GAP_MOBILE, estimateCardBlockSize } from "@/lib/ui/layout";
import { cn, getRandomItems } from "@/lib/utils";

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

  const items: Trending[] = useMemo(() => data?.pages.flatMap((page) => page.results) ?? [], [data]);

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

  const rowGap = isDesktop ? CARD_ROW_GAP_DESKTOP : CARD_ROW_GAP_MOBILE;
  const virtualizer = useWindowVirtualizer({
    count: items.length,
    estimateSize: () => estimateCardBlockSize(isDesktop),
    overscan: 5,
    gap: rowGap,
    lanes: cardsPerRow,
  });

  const virtualItems = virtualizer.getVirtualItems();

  // Infinite scroll: fetch the next page when the last rendered item nears the end.
  useEffect(() => {
    if (!virtualItems.length || !hasNextPage || isFetchingNextPage) return;
    const lastItem = virtualItems[virtualItems.length - 1];
    if (lastItem.index >= items.length - 1 - cardsPerRow * 2) {
      fetchNextPage();
    }
  }, [hasNextPage, fetchNextPage, items.length, isFetchingNextPage, virtualItems, cardsPerRow]);

  if (isLoading) return <TrendingSkeleton />;

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-lg text-red-500">Failed to load trending {copy.plural}</div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-lg">No trending {copy.plural} found</div>
      </div>
    );
  }

  return (
    <>
      {hero && (
        <MediaHero
          title={getMediaTitle(hero)}
          overview={hero.overview}
          backdropPath={hero.backdrop_path || ""}
          detailsLink={`/${mediaType}/${hero.id}`}
        />
      )}
      <section
        className={cn("w-[85vw] px-2 sm:px-4 md:px-6 lg:px-8 mx-auto my-2 sm:my-6")}
        aria-label={`${copy.heading} Section`}
      >
        <h2 className={cn("text-2xl font-bold text-center mb-2 sm:mb-4")}>{copy.heading}</h2>
        <div
          style={{
            height: `${virtualizer.getTotalSize()}px`,
            width: "100%",
            position: "relative",
          }}
        >
          {virtualItems.map((virtualItem) => {
            const item = items[virtualItem.index];
            const { runtime, rating } = cardEnrichment(
              enrichment[titleKey({ id: item.id, mediaType })]
            );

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
                  padding: isDesktop ? "0.5rem" : "0.25rem",
                }}
              >
                <InteractiveMediaCard
                  media={item}
                  type={mediaType}
                  runtime={runtime}
                  rating={rating}
                />
              </div>
            );
          })}
        </div>
        {isFetchingNextPage && (
          <div className="text-center col-span-full py-4">Loading more...</div>
        )}
      </section>
    </>
  );
}
