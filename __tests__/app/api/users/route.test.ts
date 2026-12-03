import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSession, findMany } = vi.hoisted(() => ({
  getSession: vi.fn(),
  findMany: vi.fn(),
}));

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@/lib/prisma", () => ({ default: { user: { findMany } } }));

const rows = [
  { id: "u2", name: "Bea", email: "bea@example.com", image: null },
  { id: "u3", name: "Cal", email: "cal@example.com", image: "https://img/cal.png" },
];

// Behaves like Prisma: returns only the columns the route asks for.
function selectColumns(args: { select?: Record<string, boolean> }) {
  const select = args.select;
  if (!select) return rows;
  return rows.map((row) => Object.fromEntries(Object.entries(row).filter(([key]) => select[key])));
}

describe("GET /api/users", () => {
  beforeEach(() => {
    getSession.mockReset();
    findMany.mockReset();
    findMany.mockImplementation(async (args) => selectColumns(args));
  });

  it("returns 401 without a session", async () => {
    getSession.mockResolvedValue(null);
    const { GET } = await import("@/app/api/users/route");
    const res = await GET();
    expect(res.status).toBe(401);
  });

  it("lists recipients as id, name and image only, never email", async () => {
    getSession.mockResolvedValue({ user: { id: "u1" } });
    const { GET } = await import("@/app/api/users/route");
    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.users).toHaveLength(2);
    for (const user of body.users) {
      expect(user).not.toHaveProperty("email");
      expect(Object.keys(user).sort()).toEqual(["id", "image", "name"]);
    }
    expect(JSON.stringify(body)).not.toContain("@example.com");
  });

  it("asks only for Members: no Guests, no House account, not the caller", async () => {
    getSession.mockResolvedValue({ user: { id: "u1" } });
    const { GET } = await import("@/app/api/users/route");
    await GET();
    const { recipientFilter } = await import("@/lib/recommendation-recipients");
    const { HOUSE_USER_ID } = await import("@/lib/guest-demo");

    expect(findMany.mock.calls[0][0].where).toEqual({
      AND: [recipientFilter, { id: { not: "u1" } }],
    });
    expect(recipientFilter).toEqual({
      id: { not: HOUSE_USER_ID },
      OR: [{ isAnonymous: false }, { isAnonymous: null }],
    });
  });

  it("lists nobody for a Guest, who cannot send", async () => {
    getSession.mockResolvedValue({ user: { id: "g1", isAnonymous: true } });
    const { GET } = await import("@/app/api/users/route");
    const res = await GET();

    expect(res.status).toBe(200);
    expect((await res.json()).users).toEqual([]);
    expect(findMany).not.toHaveBeenCalled();
  });
});
