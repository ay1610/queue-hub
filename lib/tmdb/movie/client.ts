// Kept only so lib/media-details-hooks.ts, lib/watch-later-details-hooks.ts and
// PrefetchMediaDetailsOnHover.tsx (YAT-7) keep compiling. They should call
// `tmdb.movie.details` from "@/lib/tmdb/adapter" directly; delete this file then.
import { tmdb } from "../adapter";

export const getMovieDetails = tmdb.movie.details;
