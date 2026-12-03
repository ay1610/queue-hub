import { TMDBHttpError } from "@/lib/types/tmdb";

/**
 * Fetches an endpoint from TMDB and parses the JSON body.
 *
 * On the server it calls TMDB directly with the server-only `TMDB_API_KEY`.
 * In the browser it calls the `/api/tmdb` proxy, which adds the key, so no
 * credential reaches the client.
 *
 * @template T - The expected response type.
 * @param endpoint - The TMDB API endpoint (e.g., '/movie/popular').
 * @returns A promise resolving to the parsed response of type T.
 * @throws {TMDBHttpError} When TMDB answers with a non-2xx status. Carries `status`.
 * @throws {Error} When the API key is missing on the server.
 */
export async function tmdbFetcher<T>(endpoint: string): Promise<T> {
  const res =
    typeof window === "undefined"
      ? await fetchFromTMDB(endpoint)
      : await fetch(`${window.location.origin}/api/tmdb${endpoint}`);

  if (!res.ok) {
    const body = await res.text();
    throw new TMDBHttpError(res.status, body || "Failed to fetch from TMDB");
  }

  return res.json();
}

async function fetchFromTMDB(endpoint: string): Promise<Response> {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new Error("TMDB API key is missing. Ensure TMDB_API_KEY is set.");
  }

  const baseUrl = process.env.TMDB_URL || "https://api.themoviedb.org/3";
  return fetch(`${baseUrl}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
  });
}
