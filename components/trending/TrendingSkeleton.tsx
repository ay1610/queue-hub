import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * TrendingSkeleton displays a loading skeleton for a trending feed (movies or TV shows).
 * It shows both a hero skeleton and a grid of card skeletons.
 */
export function TrendingSkeleton({ showHero = true }: { showHero?: boolean }) {
  return (
    <>
      {showHero && (
        <section className="relative w-[85vw] min-h-[60vh] h-[60vw] max-h-[700px] flex items-end overflow-hidden bg-black px-8 md:px-16 lg:px-24 py-8 md:py-16 lg:py-24 mx-auto">
          <Skeleton className="absolute inset-0" /> {/* Backdrop */}
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/90 via-black/60 to-transparent" />
          {/* Gradient overlay */}
          <div className="relative z-20 max-w-4xl w-full flex flex-col items-center justify-center text-center mx-auto">
            <Skeleton className="h-12 md:h-14 lg:h-16 w-2/3 max-w-lg mb-4 mx-auto" /> {/* Title */}
            <Skeleton className="h-6 w-full max-w-2xl mb-2 mx-auto" /> {/* Overview line 1 */}
            <Skeleton className="h-6 w-4/5 max-w-xl mb-2 mx-auto" /> {/* Overview line 2 */}
            <Skeleton className="h-6 w-3/5 max-w-lg mb-6 mx-auto" /> {/* Overview line 3 */}
            <Skeleton className="h-8 w-24 rounded-md mx-auto" /> {/* Button */}
          </div>
        </section>
      )}

      <div className="mx-auto mt-8 px-[clamp(1.25rem,4vw,4rem)]">
        <Skeleton className="mb-3 h-7 w-56" /> {/* Section title */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, index) => (
            <div key={index}>
              <Skeleton className="aspect-[2/3] w-full" /> {/* Poster window */}
              <Skeleton className="mt-2 h-3 w-1/3" /> {/* Edge print */}
              <Skeleton className="mt-2 h-5 w-5/6" /> {/* Title */}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
