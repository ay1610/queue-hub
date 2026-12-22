"use client";

import { benchAction } from "@/components/ui/bench-action";
import primary from "@/components/bench/bench-primary.module.css";
import { useEffect } from "react";

export default function HomeError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Optionally log the error to an error reporting service
        console.error(error);
    }, [error]);

    return (
        <main className="container mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[50vh]">
            <div className="text-center max-w-md mx-auto">
                <h2 className="text-2xl font-bold mb-4 text-bench-ink">Something went wrong!</h2>
                <p className="text-bench-muted mb-6">
                    We couldn&apos;t load the content you requested. This might be due to a temporary issue or network problem.
                </p>
                <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                    <button type="button" onClick={reset} className={primary.primary}>
                        Try again
                    </button>
                    {/* eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full reload recovers from the failed render */}
                    <button type="button" onClick={() => window.location.href = "/"} className={benchAction({ size: "text" })}>
                        Go to homepage
                    </button>
                </div>
            </div>
        </main>
    );
}