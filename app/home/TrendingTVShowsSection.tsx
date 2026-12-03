import { tmdb } from "@/lib/tmdb/adapter";
import { TrendingTVShowsCarousel } from "@/components/trending-tvshows/TrendingTVShowsCarousel";
import { enrichTitles } from "@/lib/title-enrichment/enrich";
import { cardEnrichment, titleKey, type EnrichmentByTitle } from "@/lib/title-enrichment/types";
import type { EnrichedTVShowData } from "@/lib/types/tmdb";
import Link from "next/link";

export default async function TrendingTVShowsSection() {
    const tvData = await tmdb.tv.trending(1);
    const topTVShows = tvData?.results?.slice(0, 20) ?? [];
    // Badges are optional: if enrichment fails, the carousel still renders.
    const enrichment = await enrichTitles(
        topTVShows.map((tvShow) => ({ id: tvShow.id, mediaType: "tv" as const }))
    ).catch((error): EnrichmentByTitle => {
        console.error("Trending TV enrichment failed:", error);
        return {};
    });
    const enrichedTVShows: EnrichedTVShowData[] = topTVShows.map((tvShow) => {
        const { runtime, rating } = cardEnrichment(
            enrichment[titleKey({ id: tvShow.id, mediaType: "tv" })]
        );
        return { ...tvShow, imdbRuntime: runtime, imdbRating: rating };
    });
    return (
        <section className="mt-12" aria-label="Trending TV Shows">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-bold">Trending TV Shows</h2>
                <Link
                    href="/trending/tv-server"
                    className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                >
                    See All
                </Link>
            </div>
            <TrendingTVShowsCarousel tvShows={enrichedTVShows} />
        </section>
    );
}