import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import type { User } from "@prisma/client";
import { authHref } from "@/lib/return-path";

/**
 * Fetches the current session and user, or redirects to sign-in if not authenticated.
 * Sign-in sends the visitor back to `returnTo` afterwards.
 * Usage: const user = await getProtectedUser("/watch-list");
 *
 * @returns {Promise<User>} The authenticated user object.
 */
export async function getProtectedUser(returnTo: string): Promise<User> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect(authHref("/sign-in", returnTo));
  }
  return session.user as User;
}
