import { MediaDetailPage } from "@/components/MediaDetailPage";
import { getProtectedUser } from "@/lib/auth-helpers";

/**
 * Detail page for a TV show. The Title detail module does the work.
 * Like every other app page it is for Members and Guests: a signed-out visitor goes to sign-in
 * and comes back here afterwards.
 */
export default async function TVDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await getProtectedUser(`/tv/${encodeURIComponent(id)}`);
  return <MediaDetailPage id={Number(id)} mediaType="tv" />;
}
