# TMDB adapter

One adapter, keyed by media type, owns every TMDB call: auth, errors (with HTTP status), response shapes and React Query keys.

```ts
import { tmdb, tmdbKeys } from "@/lib/tmdb/adapter";

await tmdb.movie.details(550, "videos,watch/providers");
await tmdb.tv.trending(2);
await tmdb[mediaType].externalIds(id); // same API for "movie" and "tv"
await tmdb.search("fight club");
```

| File                | Owns                                                                           |
| ------------------- | ------------------------------------------------------------------------------ |
| `adapter.ts`        | `tmdb` (endpoints per media type, search, regions) and `tmdbKeys` (query keys) |
| `transport.ts`      | Auth and HTTP. Server calls TMDB directly, the browser calls `/api/tmdb`       |
| `error-handling.ts` | ID and page validation, and mapping HTTP status to typed errors                |
| `hooks.ts`          | Client React Query hooks (`useGenres`, `useVideos`, `useWatchProviders`, ...)  |
| `trending.ts`       | `trendingInfiniteOptions`: the trending feed's key and paging, server-safe     |

Response types live in `@/lib/types/tmdb`. There is one set.

## Setup

```bash
# .env
TMDB_API_KEY="your_tmdb_bearer_token"   # server only, never NEXT_PUBLIC_
TMDB_URL="https://api.themoviedb.org/3"  # optional
```

The browser never holds the key. `transport.ts` sends browser calls to `app/api/tmdb/[...path]/route.ts`, which adds the key on the server.

## Errors

Every adapter call that targets a movie or TV show validates its input and wraps failures:

| Cause                           | Error                                      |
| ------------------------------- | ------------------------------------------ |
| Non-positive-integer ID or page | `TMDBValidationError` (TMDB is not called) |
| HTTP 404                        | `TMDBNotFoundError`                        |
| HTTP 429                        | `TMDBRateLimitError`                       |
| Anything else                   | `TMDBMovieError` or `TMDBTVError`          |

The wrapped error's `context.httpStatus` holds the status when TMDB answered. The raw transport error is `TMDBHttpError` with `status`. `search` and `watchProviderRegions` throw it unwrapped.

## Query keys

Server prefetch and client hooks both take keys from `tmdbKeys`, so hydration always matches. The trending feed goes one step further: its key and paging live in `trendingInfiniteOptions`, which the server page prefetches with and `useInfiniteTrending` reads with:

```ts
await queryClient.prefetchInfiniteQuery(trendingInfiniteOptions("movie"));
```
