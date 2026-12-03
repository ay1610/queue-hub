import { tmdb } from "@/lib/tmdb/adapter";
import { TrendingMoviesCarousel } from "@/components/trending-movies/TrendingMoviesCarousel";
import { enrichTitles } from "@/lib/title-enrichment/enrich";
import { cardEnrichment, titleKey, type EnrichmentByTitle } from "@/lib/title-enrichment/types";
import type { EnrichedMovieData } from "@/lib/types/tmdb";
import Link from "next/link";

export default async function TrendingMoviesSection() {
    const moviesData = await tmdb.movie.trending(1);
    const topMovies = moviesData?.results?.slice(0, 20) ?? [];
    // Badges are optional: if enrichment fails, the carousel still renders.
    const enrichment = await enrichTitles(
        topMovies.map((movie) => ({ id: movie.id, mediaType: "movie" as const }))
    ).catch((error): EnrichmentByTitle => {
        console.error("Trending movies enrichment failed:", error);
        return {};
    });
    const enrichedMovies: EnrichedMovieData[] = topMovies.map((movie) => {
        const { runtime, rating } = cardEnrichment(
            enrichment[titleKey({ id: movie.id, mediaType: "movie" })]
        );
        return { ...movie, imdbRuntime: runtime, imdbRating: rating };
    });
    return (
        <section className="mt-8" aria-label="Trending Movies">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-bold">Trending Movies</h2>
                <Link
                    href="/trending/movies"
                    className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                >
                    See All
                </Link>
            </div>
            <TrendingMoviesCarousel movies={enrichedMovies} />
        </section>
    );
}