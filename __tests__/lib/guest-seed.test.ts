// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  GUEST_WATCH_LIST,
  HOUSE_RECOMMENDATIONS,
  HOUSE_USER_ID,
  seedGuest,
} from "@/lib/guest-demo";

// Runs against a real Postgres with migrations applied. Skipped without DATABASE_URL, and refuses
// anything that is not a local database because the test inserts and deletes rows.
const url = process.env.DATABASE_URL ?? "";
const isLocalDb = /localhost|127\.0\.0\.1/.test(url);

describe.skipIf(!isLocalDb)("seedGuest", () => {
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  const guestId = "seed-test-guest";

  const cleanup = async () => {
    await prisma.user.deleteMany({ where: { id: { in: [guestId, HOUSE_USER_ID] } } });
  };

  beforeAll(async () => {
    await cleanup();
    await prisma.user.create({
      data: {
        id: guestId,
        name: "Guest",
        email: "seed-test-guest@seed.test",
        emailVerified: false,
        isAnonymous: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  });

  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
  });

  it("gives the Guest a watch list and House Recommendations, and stays the same on a second run", async () => {
    await seedGuest(prisma, guestId);
    await seedGuest(prisma, guestId);

    expect(await prisma.watchLater.count({ where: { userId: guestId } })).toBe(
      GUEST_WATCH_LIST.length
    );
    expect(
      await prisma.recommendation.count({ where: { fromUserId: HOUSE_USER_ID, toUserId: guestId } })
    ).toBe(HOUSE_RECOMMENDATIONS.length);
    expect(await prisma.user.count({ where: { id: HOUSE_USER_ID } })).toBe(1);
  });

  it("makes a House account nobody can sign in as", async () => {
    const house = await prisma.user.findUniqueOrThrow({
      where: { id: HOUSE_USER_ID },
      include: { accounts: true },
    });
    expect(house.name).toBe("Queue Hub");
    expect(house.accounts).toHaveLength(0);
  });
});
