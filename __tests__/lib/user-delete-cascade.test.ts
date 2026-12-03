// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Runs against a real Postgres with migrations applied. Skipped without DATABASE_URL, and refuses
// anything that is not a local database because the test inserts and deletes rows.
const url = process.env.DATABASE_URL ?? "";
const isLocalDb = /localhost|127\.0\.0\.1/.test(url);

describe.skipIf(!isLocalDb)("deleting a User", () => {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: url }),
  });
  const ids = ["cascade-test-a", "cascade-test-b", "cascade-test-c"];
  const [a, b, c] = ids;

  const makeUser = (id: string) =>
    prisma.user.create({
      data: {
        id,
        name: id,
        email: `${id}@cascade.test`,
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

  const cleanup = async () => {
    await prisma.recommendation.deleteMany({
      where: { OR: [{ fromUserId: { in: ids } }, { toUserId: { in: ids } }] },
    });
    await prisma.watchLater.deleteMany({ where: { userId: { in: ids } } });
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
  };

  beforeAll(async () => {
    await cleanup();
    await Promise.all(ids.map(makeUser));
    await prisma.watchLater.createMany({
      data: [
        { userId: a, mediaId: 1, mediaType: "movie" },
        { userId: a, mediaId: 2, mediaType: "tv" },
        { userId: b, mediaId: 1, mediaType: "movie" },
      ],
    });
    await prisma.recommendation.createMany({
      data: [
        { fromUserId: a, toUserId: b, mediaId: 1, mediaType: "movie", message: "a to b" },
        { fromUserId: b, toUserId: a, mediaId: 2, mediaType: "movie", message: "b to a" },
        { fromUserId: b, toUserId: c, mediaId: 3, mediaType: "movie", message: "b to c" },
      ],
    });
  });

  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  it("removes their watch list and every Recommendation they sent or received, and keeps the rest", async () => {
    await prisma.user.delete({ where: { id: a } });

    expect(await prisma.watchLater.count({ where: { userId: a } })).toBe(0);
    expect(
      await prisma.recommendation.count({
        where: { OR: [{ fromUserId: a }, { toUserId: a }] },
      }),
    ).toBe(0);

    expect(await prisma.watchLater.count({ where: { userId: b } })).toBe(1);
    const remaining = await prisma.recommendation.findMany({
      where: { fromUserId: b, toUserId: c },
    });
    expect(remaining).toHaveLength(1);
  });
});
