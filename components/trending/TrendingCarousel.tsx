"use client";
import { Carousel } from "@/components/ui/Carousel";
import { TitleCard, type CardTitle } from "@/components/title-card/TitleCard";
import type { TitleEnrichment } from "@/lib/title-enrichment/types";
import type { MediaType } from "@/lib/tmdb/adapter";

/** One card: the title's fields and its already-fetched enrichment, if it has any. */
export interface TrendingCarouselItem {
  title: CardTitle;
  enrichment?: TitleEnrichment;
}

export function TrendingCarousel({
  mediaType,
  items,
}: {
  mediaType: MediaType;
  items: TrendingCarouselItem[];
}) {
  return (
    <Carousel
      items={items}
      renderItem={({ title, enrichment }) => (
        <TitleCard key={title.id} title={title} mediaType={mediaType} enrichment={enrichment} />
      )}
      // A fraction leaves the next frame partly in view, so the rail reads as scrollable.
      slidesPerView={1.7}
      breakpoints={{
        "(min-width: 640px)": 3.3,
        "(min-width: 1024px)": 4.3,
        "(min-width: 1280px)": 5.3,
      }}
      autoplay={true}
      pauseOnHover={true}
    />
  );
}
