"use client";
import { Carousel } from "@/components/ui/Carousel";
import {
  InteractiveMediaCard,
  type MediaCardWithActionButtonsProps,
} from "@/components/media-card/MediaCardWithActionButtons";
import type { MediaType } from "@/lib/tmdb/adapter";

/** One card: the title's fields and its already-fetched enrichment, as the card takes them. */
export type TrendingCarouselItem = Pick<
  MediaCardWithActionButtonsProps,
  "media" | "runtime" | "rating"
>;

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
      renderItem={({ media, runtime, rating }) => (
        <InteractiveMediaCard
          key={media.id}
          media={media}
          type={mediaType}
          runtime={runtime}
          rating={rating}
        />
      )}
      slidesPerView={5}
      autoplay={true}
      pauseOnHover={true}
    />
  );
}
