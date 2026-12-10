import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import type { User } from "@prisma/client";
import { signInHref } from "@/lib/return-path";

/**
 * Fetches the current session and user, or redirects to sign-in if not authenticated.
 * Usage: const user = await getProtectedUser();
 *
 * Pass `returnTo` (a path on this site) to bring the visitor back to it after signing in.
 *
 * @returns {Promise<User>} The authenticated user object.
 */
export async function getProtectedUser(returnTo?: string): Promise<User> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect(signInHref(returnTo));
  }
  return session.user as User;
}
