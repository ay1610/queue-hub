
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

import React from "react";
import { render, screen } from "@testing-library/react";
import Navbar from "../navbar";
import { ThemeProvider } from "next-themes";
import userEvent from "@testing-library/user-event";

// Mock next/navigation for redirect and router used by SearchBar
vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

const useSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth-client", () => ({
  authClient: { useSession, signOut: vi.fn() },
}));

const signedIn = {
  data: { user: { name: "Test User", email: "test@example.com" }, session: {} },
};
const guest = {
  data: {
    user: { name: "Guest", email: "temp-x@anonymous.placeholder.invalid", isAnonymous: true },
    session: {},
  },
};
const signedOut = { data: null };

function renderNavbar() {
  return render(
    <ThemeProvider attribute="class">
      <Navbar />
    </ThemeProvider>
  );
}

describe("Navbar", () => {
  beforeEach(() => {
    useSession.mockReturnValue(signedOut);
  });

  it("renders the brand name", () => {
    renderNavbar();
    expect(screen.getByText(/Queue Hub\./i)).toBeInTheDocument();
  });

  it("shows sign in button when not authenticated", () => {
    renderNavbar();
    expect(screen.getByText(/Sign In/i)).toBeInTheDocument();
  });

  it("shows a Demo badge and a sign-up link for a Guest, and neither for a Member", () => {
    useSession.mockReturnValue(guest);
    const { unmount } = renderNavbar();
    expect(screen.getByText("Demo")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /save your list/i })[0]).toHaveAttribute(
      "href",
      "/sign-up"
    );
    unmount();

    useSession.mockReturnValue(signedIn);
    renderNavbar();
    expect(screen.queryByText("Demo")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /save your list/i })).not.toBeInTheDocument();
  });

  it("switches to the signed-in UI when the session appears, without remounting", () => {
    const { rerender } = renderNavbar();
    expect(screen.queryByLabelText(/open profile/i)).not.toBeInTheDocument();

    useSession.mockReturnValue(signedIn);
    rerender(
      <ThemeProvider attribute="class">
        <Navbar />
      </ThemeProvider>
    );
    expect(screen.getByLabelText(/open profile/i)).toBeInTheDocument();
    expect(screen.queryByText(/Sign In/i)).not.toBeInTheDocument();
  });

  it("shows popover and calls sign out", async () => {
    useSession.mockReturnValue(signedIn);
    renderNavbar();
    const avatarButton = await screen.findByLabelText(/open profile/i);
    await userEvent.click(avatarButton);
    expect(await screen.findByText("Test User")).toBeInTheDocument();
    expect(screen.getByText("test@example.com")).toBeInTheDocument();
    const signOutBtn = screen.getByRole("button", { name: /sign out/i });
    await userEvent.click(signOutBtn);
    const { authClient } = await import("@/lib/auth-client");
    expect(authClient.signOut).toHaveBeenCalled();
  });
});
