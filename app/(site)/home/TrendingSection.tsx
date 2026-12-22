import { GhostRow } from "@/components/ghost/Ghost";
import { RailBand, RailSection } from "@/components/rail/Rail";
import {
  TrendingCarousel,
  type TrendingCarouselItem,
} from "@/components/trending/TrendingCarousel";
import { TRENDING } from "@/components/trending/trending-config";
import { enrichTitles } from "@/lib/title-enrichment/enrich";
import { titleKey, type EnrichmentByTitle } from "@/lib/title-enrichment/types";
import { tmdb, type MediaType } from "@/lib/tmdb/adapter";
import type { TMDBMovie, TMDBTVShow } from "@/lib/types/tmdb";

/** Shown in `Suspense` while `TrendingSection` loads. */
export function TrendingSectionFallback({ mediaType }: { mediaType: MediaType }) {
  const copy = TRENDING[mediaType];
  return (
    <RailSection id={`trending-${mediaType}`} title={copy.heading} href={copy.feedPath} loading>
      <RailBand>
        <GhostRow />
      </RailBand>
    </RailSection>
  );
}

/** Only what the card shows, so the page ships a small payload to the carousel. */
function cardTitle(item: TMDBMovie | TMDBTVShow): TrendingCarouselItem["title"] {
  const { id, poster_path, vote_average, genre_ids } = item;
  return "title" in item
    ? { id, poster_path, vote_average, genre_ids, title: item.title }
    : { id, poster_path, vote_average, genre_ids, name: item.name };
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
    title: cardTitle(item),
    enrichment: enrichment[titleKey({ id: item.id, mediaType })],
  }));

  return (
    <RailSection id={`trending-${mediaType}`} title={copy.heading} href={copy.feedPath}>
      <RailBand>
        <TrendingCarousel mediaType={mediaType} items={items} />
      </RailBand>
    </RailSection>
  );
}
