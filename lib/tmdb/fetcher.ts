// Reusable TMDB API fetcher utility
/**
 * Fetches data from the TMDB API with the provided endpoint and options.
 *
 * @template T - The expected response type.
 * @param endpoint - The TMDB API endpoint (e.g., '/movie/popular').
 * @param options - Optional fetch options.
 * @returns A promise resolving to the parsed response of type T.
 * @throws If the API key is missing or the response is not OK.
 */
export async function tmdbFetcher<T>(endpoint: string, options?: RequestInit): Promise<T> {
  // The browser goes through /api/tmdb, which adds the server-only key.
  const res =
    typeof window === "undefined"
      ? await fetchFromTMDB(endpoint, options)
      : await fetch(`${window.location.origin}/api/tmdb${endpoint}`, options);

  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || "Failed to fetch from TMDB");
  }

  return res.json();
}

async function fetchFromTMDB(endpoint: string, options?: RequestInit): Promise<Response> {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new Error("TMDB API key is missing. Ensure TMDB_API_KEY is set.");
  }

  const baseUrl = process.env.TMDB_URL || "https://api.themoviedb.org/3";
  return fetch(`${baseUrl}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    ...options,
  });
}
