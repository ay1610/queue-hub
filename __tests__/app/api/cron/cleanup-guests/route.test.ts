import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { deleteMany, deleteLimits } = vi.hoisted(() => ({ deleteMany: vi.fn(), deleteLimits: vi.fn() }));

vi.mock("@/lib/prisma", () => ({
  default: { user: { deleteMany }, rateLimit: { deleteMany: deleteLimits } },
}));

const call = async (authorization?: string) => {
  const { GET } = await import("@/app/api/cron/cleanup-guests/route");
  const headers: Record<string, string> = authorization === undefined ? {} : { authorization };
  return GET(new NextRequest("http://localhost/api/cron/cleanup-guests", { headers }));
};

describe("GET /api/cron/cleanup-guests", () => {
  beforeEach(() => {
    deleteMany.mockReset();
    deleteMany.mockResolvedValue({ count: 3 });
    deleteLimits.mockReset();
    deleteLimits.mockResolvedValue({ count: 2 });
    vi.stubEnv("CRON_SECRET", "s3cret");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("returns 401 with no Authorization header and deletes nothing", async () => {
    expect((await call()).status).toBe(401);
    expect(deleteMany).not.toHaveBeenCalled();
  });

  it("returns 401 for a wrong secret, a bare secret, a wrong scheme and a different length", async () => {
    for (const header of [
      "Bearer nope",
      "s3cret",
      "Bearer s3cre",
      "Bearer s3cret2",
      "bearer s3cret",
    ]) {
      expect((await call(header)).status).toBe(401);
    }
    expect(deleteMany).not.toHaveBeenCalled();
  });

  it("never runs when CRON_SECRET is empty or unset, even for 'Bearer undefined'", async () => {
    vi.stubEnv("CRON_SECRET", "");
    expect((await call("Bearer ")).status).toBe(500);
    vi.stubEnv("CRON_SECRET", undefined);
    expect((await call("Bearer undefined")).status).toBe(500);
    expect(deleteMany).not.toHaveBeenCalled();
  });

  it("returns the deleted count for the right secret", async () => {
    const res = await call("Bearer s3cret");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ deleted: 3, rateLimitRows: 2 });
  });

  it("deletes only anonymous, non-House users with no session since 7 days ago", async () => {
    await call("Bearer s3cret");
    const { HOUSE_USER_ID } = await import("@/lib/guest-demo");
    const where = deleteMany.mock.calls[0][0].where;
    const cutoff: Date = where.createdAt.lt;

    expect(where.isAnonymous).toBe(true);
    expect(where.id).toEqual({ not: HOUSE_USER_ID });
    expect(where.sessions).toEqual({ none: { updatedAt: { gte: cutoff } } });
    const ageDays = (Date.now() - cutoff.getTime()) / 86_400_000;
    expect(ageDays).toBeGreaterThan(6.99);
    expect(ageDays).toBeLessThan(7.01);
  });

  it("deletes only API rate-limit windows idle for a day, never better-auth's rows", async () => {
    await call("Bearer s3cret");
    const where = deleteLimits.mock.calls[0][0].where;
    expect(where.key).toEqual({ startsWith: "api:" });
    const ageHours = (Date.now() - Number(where.lastRequest.lt)) / 3_600_000;
    expect(ageHours).toBeGreaterThan(23.99);
    expect(ageHours).toBeLessThan(24.01);
  });

  it("returns 500 when the delete fails", async () => {
    deleteMany.mockRejectedValue(new Error("db down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await call("Bearer s3cret")).status).toBe(500);
  });
});
