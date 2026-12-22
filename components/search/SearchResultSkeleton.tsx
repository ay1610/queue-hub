import { GhostCardGrid } from "@/components/ghost/Ghost";

/** Loading state for search results: empty frame windows with an edge print and a title line. */
export function SearchResultSkeleton() {
  return <GhostCardGrid label="Loading search results" />;
}
