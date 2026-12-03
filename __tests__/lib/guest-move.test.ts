// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { moveGuestLists } from "@/lib/guest-demo";

// Runs against a real Postgres with migrations applied. Skipped without DATABASE_URL, and refuses
// anything that is not a local database because the test inserts and deletes rows.
const url = process.env.DATABASE_URL ?? "";
const isLocalDb = /localhost|127\.0\.0\.1/.test(url);

describe.skipIf(!isLocalDb)("moveGuestLists", () => {
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  const guestId = "move-test-guest";
  const memberId = "move-test-member";
  // Own sender, not the House account: guest-seed.test.ts deletes that row and test files run in parallel.
  const senderId = "move-test-sender";
  const titles = [
    { mediaId: 1, mediaType: "movie" },
    { mediaId: 2, mediaType: "tv" },
  ];
  const recs = [
    { mediaId: 3, mediaType: "movie", message: "a" },
    { mediaId: 4, mediaType: "tv", message: "b" },
  ];

  const newUser = (id: string, isAnonymous: boolean) =>
    prisma.user.create({
      data: {
        id,
        name: id,
        email: `${id}@move.test`,
        emailVerified: false,
        isAnonymous,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

  const cleanup = async () => {
    await prisma.user.deleteMany({ where: { id: { in: [guestId, memberId, senderId] } } });
  };

  beforeAll(async () => {
    await cleanup();
    await newUser(guestId, true);
    await newUser(memberId, false);
    await newUser(senderId, false);
  });

  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  it("moves the watch list and received Recommendations, skipping ones the Member already has", async () => {
    await prisma.watchLater.createMany({
      data: [...titles, { mediaId: 999, mediaType: "movie" }].map((t) => ({
        userId: guestId,
        ...t,
      })),
    });
    await prisma.recommendation.createMany({
      data: recs.map((r) => ({ fromUserId: senderId, toUserId: guestId, ...r })),
    });
    // Member already has one title and one Recommendation the Guest also has.
    await prisma.watchLater.create({ data: { userId: memberId, ...titles[0] } });
    await prisma.recommendation.create({
      data: { fromUserId: senderId, toUserId: memberId, ...recs[0] },
    });

    await moveGuestLists(prisma, guestId, memberId);

    const moved = await prisma.watchLater.findMany({ where: { userId: memberId } });
    expect(moved.map((t) => t.mediaId).sort((a, b) => a - b)).toEqual([1, 2, 999]);
    expect(await prisma.recommendation.count({ where: { toUserId: memberId } })).toBe(recs.length);

    // The plugin deletes the Guest next; the Member's copies must survive the cascade.
    await prisma.user.delete({ where: { id: guestId } });
    expect(await prisma.watchLater.count({ where: { userId: memberId } })).toBe(3);
    expect(await prisma.recommendation.count({ where: { toUserId: memberId } })).toBe(recs.length);
  });

  it("is safe to run twice", async () => {
    await newUser(guestId, true);
    await prisma.watchLater.create({ data: { userId: guestId, ...titles[1] } });
    await moveGuestLists(prisma, guestId, memberId);
    await moveGuestLists(prisma, guestId, memberId);
    expect(await prisma.watchLater.count({ where: { userId: memberId } })).toBe(3);
  });
});
