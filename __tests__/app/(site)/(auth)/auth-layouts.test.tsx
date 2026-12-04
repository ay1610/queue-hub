// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSession, redirect } = vi.hoisted(() => ({
  getSession: vi.fn(),
  redirect: vi.fn((to: string) => {
    throw new Error(`redirect:${to}`);
  }),
}));

vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@/lib/auth-flags", () => ({ signUpEnabled: true }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({ redirect }));

import SignInLayout from "@/app/(site)/(auth)/sign-in/layout";
import SignUpLayout from "@/app/(site)/(auth)/sign-up/layout";

describe.each([
  ["sign-in", SignInLayout],
  ["sign-up", SignUpLayout],
])("%s layout", (_name, Layout) => {
  beforeEach(() => {
    getSession.mockReset();
    redirect.mockClear();
  });

  it("shows the page to a signed-out visitor", async () => {
    getSession.mockResolvedValue(null);
    await Layout({ children: null });
    expect(redirect).not.toHaveBeenCalled();
  });

  it("shows the page to a Guest, so they can keep or discard their lists", async () => {
    getSession.mockResolvedValue({ user: { id: "g", isAnonymous: true } });
    await Layout({ children: null });
    expect(redirect).not.toHaveBeenCalled();
  });

  it("sends a signed-in Member home", async () => {
    getSession.mockResolvedValue({ user: { id: "m", isAnonymous: false } });
    await expect(Layout({ children: null })).rejects.toThrow("redirect:/");
  });
});
