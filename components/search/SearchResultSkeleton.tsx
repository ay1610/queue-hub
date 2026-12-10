import { Skeleton } from "@/components/ui/skeleton";

/** Loading state for search results: empty poster windows with an edge print and a title line. */
export function SearchResultSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: 10 }).map((_, index) => (
        <div key={index}>
          <Skeleton className="aspect-[2/3] w-full" />
          <Skeleton className="mt-2 h-3 w-1/3" />
          <Skeleton className="mt-2 h-5 w-5/6" />
        </div>
      ))}
    </div>
  );
}
