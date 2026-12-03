// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { moveGuestLists } = vi.hoisted(() => ({ moveGuestLists: vi.fn() }));

vi.mock("@/lib/prisma", () => ({ default: {} }));
vi.mock("@/lib/guest-demo", () => ({ seedGuest: vi.fn(), moveGuestLists }));

// The callback the anonymous plugin runs after any sign-in or sign-up made from a Guest session.
async function linkAccount(path: string) {
  const { auth } = await import("@/lib/auth");
  const plugin = auth.options.plugins?.find((p) => p.id === "anonymous");
  const onLinkAccount = (
    plugin?.options as { onLinkAccount?: (args: unknown) => Promise<void> } | undefined
  )?.onLinkAccount;
  if (!onLinkAccount) throw new Error("no onLinkAccount");
  await onLinkAccount({
    anonymousUser: { user: { id: "guest-1" } },
    newUser: { user: { id: "member-1" } },
    ctx: { path },
  });
}

describe("linking a Guest to a Member", () => {
  beforeEach(() => {
    moveGuestLists.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("moves the Guest's lists on sign-up", async () => {
    moveGuestLists.mockResolvedValue(undefined);
    await linkAccount("/sign-up/email");
    expect(moveGuestLists).toHaveBeenCalledWith(expect.anything(), "guest-1", "member-1");
  });

  it("moves nothing on sign-in to an existing Member, so the Guest's lists are discarded", async () => {
    await linkAccount("/sign-in/email");
    expect(moveGuestLists).not.toHaveBeenCalled();
  });

  it("logs and carries on when the move fails, so sign-up still works", async () => {
    moveGuestLists.mockRejectedValue(new Error("db down"));
    await expect(linkAccount("/sign-up/email")).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalled();
  });
});
