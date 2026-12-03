"use client";

// Kept only so lib/media-details-hooks.ts and lib/watch-later-details-hooks.ts (YAT-7)
// keep compiling. They should call `useGenres("tv")` from "@/lib/tmdb/hooks" directly;
// delete this file then.
import { useGenres } from "../hooks";

export const useTVGenres = () => useGenres("tv");
