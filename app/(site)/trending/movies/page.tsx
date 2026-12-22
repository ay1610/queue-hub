import { getProtectedUser } from "@/lib/auth-helpers";
import { TrendingFeedPage } from "@/components/trending/TrendingFeedPage";

export default async function TrendingMoviesPage() {
  await getProtectedUser("/trending/movies"); // Redirects to sign-in if not authenticated
  return <TrendingFeedPage mediaType="movie" />;
}
