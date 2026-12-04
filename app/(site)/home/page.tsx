
import { getProtectedUser } from "@/lib/auth-helpers";
import { Metadata } from "next";
import { Suspense } from "react";
import TrendingSection, { TrendingSectionFallback } from "./TrendingSection";

export const metadata: Metadata = {
  title: "Home | Queue Hub",
  description: "Discover trending movies and TV shows to add to your watch queue",
  openGraph: {
    title: "Queue Hub - Your Personal Entertainment Tracker",
    description: "Discover trending movies and TV shows to add to your watch queue",
    type: "website",
  },
};

export default async function Page() {
  const user = await getProtectedUser();

  return (
    <main className="container mx-auto px-4 py-8" aria-label="Home Page">
      <header className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">Welcome to Queue Hub, {user?.name || "User"}</h1>
        <p className="mt-2 text-muted-foreground">
          Discover trending movies and TV shows and build your watch list.
        </p>
      </header>

      <Suspense fallback={<TrendingSectionFallback mediaType="movie" />}>
        <TrendingSection mediaType="movie" />
      </Suspense>

      <Suspense fallback={<TrendingSectionFallback mediaType="tv" />}>
        <TrendingSection mediaType="tv" />
      </Suspense>
    </main>
  );
}