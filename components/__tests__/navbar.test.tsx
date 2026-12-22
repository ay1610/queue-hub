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

// jsdom has no pointer capture, which the vaul drawer calls on pointer down.
Object.assign(Element.prototype, {
  setPointerCapture: vi.fn(),
  releasePointerCapture: vi.fn(),
  hasPointerCapture: vi.fn(() => false),
});

import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import Navbar from "../navbar";
import { ThemeProvider } from "next-themes";
import userEvent from "@testing-library/user-event";

// Mock next/navigation for redirect and router used by SearchBar
vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
  usePathname: () => "/watch-list",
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

  it("links the wordmark home and the primary nav to the three lists", () => {
    renderNavbar();
    expect(screen.getByRole("link", { name: /queue hub home/i })).toHaveAttribute("href", "/");
    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((a) => a.getAttribute("href"))
    ).toEqual(["/trending/movies", "/trending/tv-server", "/watch-list"]);
    expect(within(nav).getByRole("link", { name: "Watch List" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(within(nav).getByRole("link", { name: "Trending TV" })).not.toHaveAttribute(
      "aria-current"
    );
  });

  it("offers a labelled search field", () => {
    renderNavbar();
    expect(screen.getByRole("searchbox", { name: /search movies and tv/i })).toBeInTheDocument();
  });

  it("shows sign in link when not authenticated", () => {
    renderNavbar();
    expect(screen.getAllByRole("link", { name: /sign in/i })[0]).toHaveAttribute(
      "href",
      "/sign-in?next=%2Fwatch-list"
    );
  });

  it("opens the mobile menu as a named dialog and the close button collapses it", async () => {
    renderNavbar();
    const open = screen.getByRole("button", { name: /open menu/i });
    await userEvent.click(open);
    const dialog = await screen.findByRole("dialog", { name: "Menu" });
    expect(within(dialog).getByRole("link", { name: "Trending Movies" })).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: /close menu/i }));
    await waitFor(() => expect(open).toHaveAttribute("aria-expanded", "false"));
  });

  it("collapses the mobile menu on Escape", async () => {
    renderNavbar();
    const open = screen.getByRole("button", { name: /open menu/i });
    await userEvent.click(open);
    expect(open).toHaveAttribute("aria-expanded", "true");
    await screen.findByRole("dialog", { name: "Menu" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(open).toHaveAttribute("aria-expanded", "false"));
  });

  it("shows a Demo badge and a sign-up link for a Guest, and neither for a Member", () => {
    useSession.mockReturnValue(guest);
    const { unmount } = renderNavbar();
    expect(screen.getByText("Demo")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /save your list/i })[0]).toHaveAttribute(
      "href",
      "/sign-up?next=%2Fwatch-list"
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
    expect(screen.queryByRole("link", { name: /sign in/i })).not.toBeInTheDocument();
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
