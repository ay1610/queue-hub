// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { seedGuest } = vi.hoisted(() => ({ seedGuest: vi.fn() }));

vi.mock("@/lib/prisma", () => ({ default: {} }));
vi.mock("@/lib/guest-demo", () => ({ seedGuest }));

// The hook better-auth runs after it inserts any user.
async function afterUserCreate(user: Record<string, unknown>) {
  const { auth } = await import("@/lib/auth");
  const hook = auth.options.databaseHooks?.user?.create?.after;
  if (!hook) throw new Error("no user.create.after hook");
  await hook(user as never);
}

describe("seeding a new user", () => {
  beforeEach(() => {
    seedGuest.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("seeds a Guest", async () => {
    seedGuest.mockResolvedValue(undefined);
    await afterUserCreate({ id: "g1", isAnonymous: true });
    expect(seedGuest).toHaveBeenCalledWith(expect.anything(), "g1");
  });

  it("does not seed a Member", async () => {
    await afterUserCreate({ id: "m1", isAnonymous: false });
    await afterUserCreate({ id: "m2" });
    expect(seedGuest).not.toHaveBeenCalled();
  });

  it("logs and carries on when seeding fails, so sign-in still works", async () => {
    seedGuest.mockRejectedValue(new Error("db down"));
    await expect(afterUserCreate({ id: "g2", isAnonymous: true })).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalled();
  });
});
