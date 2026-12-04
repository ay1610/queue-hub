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
      className="min-h-[660px] sm:min-h-[700px]"
      items={items}
      renderItem={({ title, enrichment }) => (
        <TitleCard
          key={title.id}
          title={title}
          mediaType={mediaType}
          enrichment={enrichment}
        />
      )}
      slidesPerView={5}
      autoplay={true}
      pauseOnHover={true}
    />
  );
}
