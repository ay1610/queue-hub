import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { getSession, findFirst, findUnique, create } = vi.hoisted(() => ({
  getSession: vi.fn(),
  findFirst: vi.fn(),
  findUnique: vi.fn(),
  create: vi.fn(),
}));

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@/lib/prisma", () => ({
  default: {
    user: { findFirst },
    recommendation: { findUnique, create },
  },
}));

const post = async (body: unknown) => {
  const { POST } = await import("@/app/api/recommendation/route");
  return POST(
    new NextRequest("http://localhost/api/recommendation", {
      method: "POST",
      body: JSON.stringify(body),
    })
  );
};

const valid = { toUserId: "member-2", mediaId: 550, mediaType: "movie", message: "watch it" };

describe("POST /api/recommendation recipients", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getSession.mockResolvedValue({ user: { id: "member-1" } });
    findUnique.mockResolvedValue(null);
    create.mockImplementation(async ({ data }) => ({ id: 1, ...data }));
  });

  it("sends to a Member", async () => {
    findFirst.mockResolvedValue({ id: "member-2" });
    const res = await post(valid);
    expect(res.status).toBe(200);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("returns 404, not 500, when the recipient is unknown, a Guest or the House account", async () => {
    // The recipient filter excludes Guests and the House account, so each of them reads as no match.
    findFirst.mockResolvedValue(null);
    for (const toUserId of ["no-such-user", "a-guest-id", "queue-hub-house"]) {
      const res = await post({ ...valid, toUserId });
      expect(res.status).toBe(404);
    }
    expect(create).not.toHaveBeenCalled();
  });

  it("filters recipients with the shared Member rule", async () => {
    findFirst.mockResolvedValue({ id: "member-2" });
    await post(valid);
    const { recipientFilter } = await import("@/lib/recommendation-recipients");
    expect(findFirst.mock.calls[0][0].where).toEqual({
      AND: [recipientFilter, { id: "member-2" }],
    });
  });

  it("refuses a Guest sender with 403", async () => {
    getSession.mockResolvedValue({ user: { id: "guest-1", isAnonymous: true } });
    const res = await post(valid);
    expect(res.status).toBe(403);
    expect(create).not.toHaveBeenCalled();
  });

  it("returns 404 for a non-string recipient id", async () => {
    const res = await post({ ...valid, toUserId: { id: "member-2" } });
    expect(res.status).toBe(404);
    expect(findFirst).not.toHaveBeenCalled();
  });
});
