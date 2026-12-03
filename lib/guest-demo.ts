// Server-only: what a new Guest starts with, and the House account that sends their samples.
import type { PrismaClient } from "@prisma/client";

/** The House account ("Queue Hub"). One fixed row; it has no credential Account, so nobody can sign in as it. */
export const HOUSE_USER_ID = "queue-hub-house";
const HOUSE_USER = {
  id: HOUSE_USER_ID,
  name: "Queue Hub",
  email: "house@queue-hub.invalid",
  emailVerified: true,
} as const;

type Title = { mediaId: number; mediaType: "movie" | "tv" };

/** Fixed TMDB ids every new Guest gets on their watch list. */
export const GUEST_WATCH_LIST: readonly Title[] = [
  { mediaId: 27205, mediaType: "movie" }, // Inception
  { mediaId: 157336, mediaType: "movie" }, // Interstellar
  { mediaId: 238, mediaType: "movie" }, // The Godfather
  { mediaId: 1396, mediaType: "tv" }, // Breaking Bad
  { mediaId: 66732, mediaType: "tv" }, // Stranger Things
];

/** Sample Recommendations from the House account. Titles differ from the watch list so both lists look fresh. */
export const HOUSE_RECOMMENDATIONS: readonly (Title & { message: string })[] = [
  { mediaId: 550, mediaType: "movie", message: "Start here: a classic you can't unsee." },
  { mediaId: 496243, mediaType: "movie", message: "Go in blind. Trust us." },
  { mediaId: 94605, mediaType: "tv", message: "Stunning to look at, hard to stop watching." },
];

type Db = Pick<PrismaClient, "user" | "watchLater" | "recommendation">;

/**
 * Copies a Guest's watch list and received Recommendations (House samples included) to the Member
 * they just signed up as, in one transaction. A row the Member already has (same unique key) is
 * skipped, not an error. The Guest's own rows are left alone: better-auth deletes the Guest next,
 * and the cascade removes them.
 */
export async function moveGuestLists(
  db: Pick<PrismaClient, "$transaction">,
  guestId: string,
  memberId: string
): Promise<void> {
  await db.$transaction(async (tx) => {
    const watchLater = await tx.watchLater.findMany({ where: { userId: guestId } });
    await tx.watchLater.createMany({
      data: watchLater.map(({ mediaId, mediaType, addedAt }) => ({
        userId: memberId,
        mediaId,
        mediaType,
        addedAt,
      })),
      skipDuplicates: true,
    });
    const received = await tx.recommendation.findMany({ where: { toUserId: guestId } });
    await tx.recommendation.createMany({
      data: received.map(({ fromUserId, mediaId, mediaType, message, createdAt }) => ({
        fromUserId,
        toUserId: memberId,
        mediaId,
        mediaType,
        message,
        createdAt,
      })),
      skipDuplicates: true,
    });
  });
}

/** Seeds a new Guest's lists. Safe to run twice: the House upsert and both inserts skip what already exists. */
export async function seedGuest(db: Db, guestId: string): Promise<void> {
  const now = new Date();
  await db.user.upsert({
    where: { id: HOUSE_USER_ID },
    update: {},
    create: { ...HOUSE_USER, createdAt: now, updatedAt: now },
  });
  await db.watchLater.createMany({
    data: GUEST_WATCH_LIST.map((title) => ({ userId: guestId, ...title })),
    skipDuplicates: true,
  });
  await db.recommendation.createMany({
    data: HOUSE_RECOMMENDATIONS.map((rec) => ({
      fromUserId: HOUSE_USER_ID,
      toUserId: guestId,
      ...rec,
    })),
    skipDuplicates: true,
  });
}
