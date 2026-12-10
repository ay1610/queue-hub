import { describe, expect, it } from "vitest";
import { safeReturnPath, signInHref } from "@/lib/return-path";

describe("safeReturnPath", () => {
  it("keeps a path on this site", () => {
    expect(safeReturnPath("/movie/550")).toBe("/movie/550");
    expect(safeReturnPath("/search?query=dune")).toBe("/search?query=dune");
  });

  it.each([
    [undefined],
    [null],
    [""],
    ["movie/550"],
    ["https://evil.example/x"],
    ["//evil.example/x"],
    ["/\\evil.example"],
    ["/\t/evil.example"],
  ])("falls back to / for %j", (raw) => {
    expect(safeReturnPath(raw)).toBe("/");
  });
});

describe("signInHref", () => {
  it("carries the page to come back to", () => {
    expect(signInHref("/movie/550")).toBe("/sign-in?next=%2Fmovie%2F550");
  });

  it("is plain /sign-in when there is nowhere special to return to", () => {
    expect(signInHref()).toBe("/sign-in");
    expect(signInHref("/")).toBe("/sign-in");
    expect(signInHref("//evil.example")).toBe("/sign-in");
  });
});
