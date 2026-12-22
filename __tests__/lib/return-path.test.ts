import { authHref, parseReturnPath } from "@/lib/return-path";

describe("parseReturnPath", () => {
  it.each([
    "/home",
    "/movie/550",
    "/watch-list",
    "/search?query=fight%20club",
    "/trending/movies#top",
    "/movie/550?x=//y",
    "/sign-insights",
  ])("accepts %s", (path) => {
    expect(parseReturnPath(path)).toBe(path);
  });

  it.each([
    ["protocol-relative", "//evil.com"],
    ["protocol-relative path", "//evil.com/movie/550"],
    ["backslash host", "/\\evil.com"],
    ["backslash later", "/movie\\..\\evil"],
    ["absolute https", "https://evil.com"],
    ["absolute http", "http://evil.com/movie/550"],
    ["javascript scheme", "javascript:alert(1)"],
    ["data scheme", "data:text/html,x"],
    ["no leading slash", "movie/550"],
    ["empty", ""],
    ["encoded slash pair", "/%2Fevil.com"],
    ["encoded backslash", "/%5Cevil.com"],
    ["encoded sign-in", "/%73ign-in"],
    ["tab trick", "/\t/evil.com"],
    ["newline trick", "/\n/evil.com"],
    ["encoded tab trick", "/%09/evil.com"],
    ["encoded newline", "/%0a/evil.com"],
    ["bad percent escape", "/%E0%A4%A"],
    ["sign-in", "/sign-in"],
    ["sign-in with query", "/sign-in?next=/home"],
    ["sign-up", "/sign-up"],
    ["sign-up subpath", "/sign-up/x"],
    ["too long", `/${"a".repeat(3000)}`],
    ["dot segments to a host", "/..//evil.com"],
    ["nested dot segments to a host", "/a/../..//evil.com"],
    ["encoded dot segments to a host", "/%2e%2e//evil.com"],
    ["dot segments to sign-in", "/movie/../sign-in"],
  ])("rejects %s", (_name, raw) => {
    expect(parseReturnPath(raw)).toBe("/home");
  });

  it("returns the path with dot segments resolved", () => {
    expect(parseReturnPath("/movie/./550")).toBe("/movie/550");
  });

  it.each([undefined, null, 42, ["/movie/550"], {}])("rejects non-string %j", (raw) => {
    expect(parseReturnPath(raw)).toBe("/home");
  });
});

describe("authHref", () => {
  it("carries a safe path as an encoded next", () => {
    expect(authHref("/sign-in", "/movie/550")).toBe("/sign-in?next=%2Fmovie%2F550");
    expect(authHref("/sign-up", "/search?query=a%20b")).toBe(
      "/sign-up?next=%2Fsearch%3Fquery%3Da%2520b"
    );
  });

  it("leaves next off for nothing, unsafe input and the default", () => {
    expect(authHref("/sign-in", undefined)).toBe("/sign-in");
    expect(authHref("/sign-in", "//evil.com")).toBe("/sign-in");
    expect(authHref("/sign-in", "/home")).toBe("/sign-in");
  });
});
