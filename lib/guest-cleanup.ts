// Server-only: removes Guests nobody has used for a week.
import type { Prisma, PrismaClient } from "@prisma/client";
import { HOUSE_USER_ID } from "@/lib/guest-demo";

export const GUEST_INACTIVE_DAYS = 7;

/**
 * A stale Guest is anonymous, not the House account, older than the cutoff, and has no session
 * touched since the cutoff. Sessions are always newer than their user, so this one filter covers
 * both "latest session is old" and "no session at all, created long ago".
 */
export function staleGuestFilter(cutoff: Date): Prisma.UserWhereInput {
  return {
    isAnonymous: true,
    id: { not: HOUSE_USER_ID },
    createdAt: { lt: cutoff },
    sessions: { none: { updatedAt: { gte: cutoff } } },
  };
}

/** Deletes stale Guests; their sessions, watch list and Recommendations go with them via cascade FKs. */
export async function deleteStaleGuests(
  db: Pick<PrismaClient, "user">,
  now: Date = new Date()
): Promise<number> {
  const cutoff = new Date(now.getTime() - GUEST_INACTIVE_DAYS * 24 * 60 * 60 * 1000);
  const { count } = await db.user.deleteMany({ where: staleGuestFilter(cutoff) });
  return count;
}
