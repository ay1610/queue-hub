import { getProtectedUser } from "@/lib/auth-helpers";
import { TrendingFeedPage } from "@/components/trending/TrendingFeedPage";

export default async function TrendingTVShowsPage() {
  await getProtectedUser("/trending/tv-server"); // Redirects to sign-in if not authenticated
  return <TrendingFeedPage mediaType="tv" />;
}
