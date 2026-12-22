import { getProtectedUser } from "@/lib/auth-helpers";
import { Metadata } from "next";
import { Suspense } from "react";
import { RailPage, RailPageHead } from "@/components/rail/Rail";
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
  await getProtectedUser("/home"); // Redirects to sign-in if not authenticated

  return (
    <RailPage label="Home Page">
      <RailPageHead title="Trending this week" note="Save a title to your queue, or pass it to a friend." />

      <Suspense fallback={<TrendingSectionFallback mediaType="movie" />}>
        <TrendingSection mediaType="movie" />
      </Suspense>

      <Suspense fallback={<TrendingSectionFallback mediaType="tv" />}>
        <TrendingSection mediaType="tv" />
      </Suspense>
    </RailPage>
  );
}
