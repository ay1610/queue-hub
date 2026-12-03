import Link from "next/link";

import { TrendingCarousel, type TrendingCarouselItem } from "@/components/trending/TrendingCarousel";
import { TRENDING } from "@/components/trending/trending-config";
import { Skeleton } from "@/components/ui/skeleton";
import { enrichTitles } from "@/lib/title-enrichment/enrich";
import { cardEnrichment, titleKey, type EnrichmentByTitle } from "@/lib/title-enrichment/types";
import { tmdb, type MediaType } from "@/lib/tmdb/adapter";
import type { TMDBMovie, TMDBTVShow } from "@/lib/types/tmdb";

function SectionHeader({ mediaType }: { mediaType: MediaType }) {
  const copy = TRENDING[mediaType];
  return (
    <div className="flex items-center justify-between mb-2">
      <h2 className="text-2xl font-bold">{copy.heading}</h2>
      <Link
        href={copy.feedPath}
        className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
      >
        See All
      </Link>
    </div>
  );
}

/** Shown in `Suspense` while `TrendingSection` loads. */
export function TrendingSectionFallback({ mediaType }: { mediaType: MediaType }) {
  const copy = TRENDING[mediaType];
  return (
    <section className={copy.homeSectionMargin} aria-label={`${copy.heading} (loading)`}>
      <SectionHeader mediaType={mediaType} />
      <div className="grid grid-flow-col gap-4 overflow-hidden">
        {Array(4)
          .fill(0)
          .map((_, i) => (
            <Skeleton key={`${mediaType}-${i}`} className="h-[280px] w-[200px] rounded-lg" />
          ))}
      </div>
    </section>
  );
}

/** Only what the card shows, so the page ships a small payload to the carousel. */
function cardMedia(item: TMDBMovie | TMDBTVShow): TrendingCarouselItem["media"] {
  const { id, poster_path, vote_average, genre_ids } = item;
  return "title" in item
    ? { id, poster_path, vote_average, genre_ids, title: item.title, release_date: item.release_date }
    : { id, poster_path, vote_average, genre_ids, name: item.name, first_air_date: item.first_air_date };
}

/** The home page's trending carousel for one media type, with its badges already fetched. */
export default async function TrendingSection({ mediaType }: { mediaType: MediaType }) {
  const copy = TRENDING[mediaType];
  const data = await tmdb[mediaType].trending(1);
  const top = data?.results?.slice(0, 20) ?? [];
  // Badges are optional: if enrichment fails, the carousel still renders.
  const enrichment = await enrichTitles(top.map((item) => ({ id: item.id, mediaType }))).catch(
    (error): EnrichmentByTitle => {
      console.error(`${copy.heading} enrichment failed:`, error);
      return {};
    }
  );
  const items = top.map((item) => ({
    media: cardMedia(item),
    ...cardEnrichment(enrichment[titleKey({ id: item.id, mediaType })]),
  }));

  return (
    <section className={copy.homeSectionMargin} aria-label={copy.heading}>
      <SectionHeader mediaType={mediaType} />
      <TrendingCarousel mediaType={mediaType} items={items} />
    </section>
  );
}
