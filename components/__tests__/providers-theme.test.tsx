import { afterEach, describe, expect, it, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { Providers } from "@/components/providers/Providers";

function osPrefersDark(dark: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query === "(prefers-color-scheme: dark)" ? dark : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
  );
}

const htmlClass = () => document.documentElement.classList;

describe("Providers theme", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.className = "";
  });

  it("follows a dark OS when the visitor has not picked a theme", async () => {
    osPrefersDark(true);
    render(<Providers>page</Providers>);
    await waitFor(() => expect(htmlClass()).toContain("dark"));
  });

  it("follows a light OS when the visitor has not picked a theme", async () => {
    osPrefersDark(false);
    render(<Providers>page</Providers>);
    await waitFor(() => expect(htmlClass()).toContain("light"));
  });

  it("keeps a saved choice over the OS", async () => {
    osPrefersDark(true);
    localStorage.setItem("theme", "light");
    render(<Providers>page</Providers>);
    await waitFor(() => expect(htmlClass()).toContain("light"));
    expect(htmlClass()).not.toContain("dark");
  });
});
