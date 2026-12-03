// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tmdb, tmdbKeys } from "@/lib/tmdb/adapter";
import {
  TMDBMovieError,
  TMDBNotFoundError,
  TMDBRateLimitError,
  TMDBTVError,
  TMDBValidationError,
} from "@/lib/types/tmdb";

/** Stubs `fetch` with one canned TMDB response and returns the mock. */
function mockTMDB(status: number, body: unknown) {
  const fetchMock = vi.fn<typeof fetch>(async () => {
    const text = typeof body === "string" ? body : JSON.stringify(body);
    return new Response(text, { status });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function requestedUrl(fetchMock: ReturnType<typeof mockTMDB>): string {
  return String(fetchMock.mock.calls[0][0]);
}

beforeEach(() => {
  vi.stubEnv("TMDB_API_KEY", "server-secret");
  vi.stubEnv("TMDB_URL", "https://tmdb.test/3");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("tmdb adapter on the server", () => {
  describe("auth", () => {
    it("calls TMDB with the server key as a bearer token", async () => {
      const fetchMock = mockTMDB(200, { id: 550 });

      await tmdb.movie.details(550);

      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe("https://tmdb.test/3/movie/550");
      expect(new Headers(init?.headers).get("Authorization")).toBe("Bearer server-secret");
    });

    it("fails without calling TMDB when the key is missing", async () => {
      vi.stubEnv("TMDB_API_KEY", "");
      const fetchMock = mockTMDB(200, {});

      await expect(tmdb.tv.details(1399)).rejects.toThrow(TMDBTVError);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("endpoints", () => {
    it.each(["movie", "tv"] as const)("builds the %s endpoints", async (type) => {
      const fetchMock = mockTMDB(200, {});

      await tmdb[type].trending(2);
      await tmdb[type].details(7, "videos,watch/providers");
      await tmdb[type].videos(7);
      await tmdb[type].externalIds(7);
      await tmdb[type].watchProviders(7);
      await tmdb[type].genres();

      const urls = fetchMock.mock.calls.map((call) => String(call[0]));
      expect(urls).toEqual([
        `https://tmdb.test/3/trending/${type}/week?page=2&include_adult=false`,
        `https://tmdb.test/3/${type}/7?append_to_response=videos,watch/providers`,
        `https://tmdb.test/3/${type}/7/videos`,
        `https://tmdb.test/3/${type}/7/external_ids`,
        `https://tmdb.test/3/${type}/7/watch/providers`,
        `https://tmdb.test/3/genre/${type}/list`,
      ]);
    });

    it("searches movies and TV shows together with the query encoded", async () => {
      const fetchMock = mockTMDB(200, { page: 1, results: [] });

      await tmdb.search("fight club & co", 3);

      expect(requestedUrl(fetchMock)).toBe(
        "https://tmdb.test/3/search/multi?query=fight%20club%20%26%20co&page=3&include_adult=false"
      );
    });

    it("lists watch provider regions", async () => {
      const fetchMock = mockTMDB(200, { results: [] });

      await tmdb.watchProviderRegions();

      expect(requestedUrl(fetchMock)).toBe("https://tmdb.test/3/watch/providers/regions");
    });

    it("returns the parsed response body", async () => {
      mockTMDB(200, { id: 550, title: "Fight Club" });

      await expect(tmdb.movie.details(550)).resolves.toEqual({ id: 550, title: "Fight Club" });
    });
  });

  describe("validation", () => {
    it.each([0, -3, 1.5, NaN])("rejects movie id %s without calling TMDB", async (id) => {
      const fetchMock = mockTMDB(200, {});

      await expect(tmdb.movie.details(id)).rejects.toBeInstanceOf(TMDBValidationError);
      await expect(tmdb.movie.videos(id)).rejects.toBeInstanceOf(TMDBValidationError);
      await expect(tmdb.movie.externalIds(id)).rejects.toBeInstanceOf(TMDBValidationError);
      await expect(tmdb.movie.watchProviders(id)).rejects.toBeInstanceOf(TMDBValidationError);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("validates TV ids the same way", async () => {
      const fetchMock = mockTMDB(200, {});

      await expect(tmdb.tv.details(0)).rejects.toThrow("Invalid TV show ID: 0");
      await expect(tmdb.movie.details(0)).rejects.toThrow("Invalid movie ID: 0");
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each(["movie", "tv"] as const)("rejects a bad %s trending page", async (type) => {
      const fetchMock = mockTMDB(200, {});

      await expect(tmdb[type].trending(0)).rejects.toBeInstanceOf(TMDBValidationError);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("errors carry the HTTP status", () => {
    it.each(["movie", "tv"] as const)("maps a 404 for a %s to TMDBNotFoundError", async (type) => {
      mockTMDB(404, { status_message: "The resource you requested could not be found." });

      const error = await tmdb[type].details(999999999).catch((e) => e);

      expect(error).toBeInstanceOf(TMDBNotFoundError);
      expect(error.status).toBe(404);
      expect(error.context).toMatchObject({ httpStatus: 404, id: 999999999, mediaType: type });
    });

    it.each(["movie", "tv"] as const)("maps a 429 for a %s to TMDBRateLimitError", async (type) => {
      mockTMDB(429, "slow down");

      const error = await tmdb[type].trending(1).catch((e) => e);

      expect(error).toBeInstanceOf(TMDBRateLimitError);
      expect(error.status).toBe(429);
      expect(error.context).toMatchObject({ httpStatus: 429 });
    });

    it("wraps other failures in the media type's error with the status", async () => {
      mockTMDB(500, "boom");

      const movieError = await tmdb.movie.videos(1).catch((e) => e);
      const tvError = await tmdb.tv.videos(1).catch((e) => e);

      expect(movieError).toBeInstanceOf(TMDBMovieError);
      expect(movieError.message).toBe("Failed to fetch movie videos");
      expect(movieError.status).toBe(500);
      expect(movieError.context).toMatchObject({ httpStatus: 500, originalMessage: "boom" });
      expect(tvError).toBeInstanceOf(TMDBTVError);
      expect(tvError.message).toBe("Failed to fetch TV show videos");
    });

    it("wraps network failures without a status", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn<typeof fetch>(async () => {
          throw new TypeError("fetch failed");
        })
      );

      const error = await tmdb.movie.genres().catch((e) => e);

      expect(error).toBeInstanceOf(TMDBMovieError);
      expect(error.status).toBeUndefined();
      expect(error.context).not.toHaveProperty("httpStatus");
      expect(error.context.originalMessage).toBe("fetch failed");
    });

    it("search and regions surface the status too", async () => {
      mockTMDB(401, "bad key");

      await expect(tmdb.search("x")).rejects.toMatchObject({ status: 401 });
      await expect(tmdb.watchProviderRegions()).rejects.toMatchObject({ status: 401 });
    });
  });
});

describe("tmdbKeys", () => {
  it("keeps movie and TV caches apart", () => {
    expect(tmdbKeys.genres("movie")).not.toEqual(tmdbKeys.genres("tv"));
    expect(tmdbKeys.videos("movie", 1)).not.toEqual(tmdbKeys.videos("tv", 1));
  });

  it("gives the same key to server prefetch and client hook", () => {
    expect(tmdbKeys.trendingInfinite("movie")).toEqual(tmdbKeys.trendingInfinite("movie"));
  });

  it("separates watch provider results by region", () => {
    expect(tmdbKeys.watchProviders("tv", 1, "US")).not.toEqual(
      tmdbKeys.watchProviders("tv", 1, "IN")
    );
  });
});
