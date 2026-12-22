/**
 * Where to send someone after sign-in, sign-up or "Try the demo".
 * The `next` query parameter is untrusted input: parseReturnPath is the only way to read it,
 * and it yields a same-origin path or the default. Nothing else builds a ReturnPath.
 */
export type ReturnPath = string & { readonly __brand: "ReturnPath" };

export const DEFAULT_RETURN_PATH = "/home" as ReturnPath;

const MAX_LENGTH = 2048;
// A browser strips tab and newline from a URL, so "/\t/evil.com" would become "//evil.com".
// Control characters and backslashes have no place in an in-app path.
const FORBIDDEN = /[\u0000-\u001f\u007f\\]/;
const AUTH_PAGE = /^\/sign-(?:in|up)(?:[/?#]|$)/;

function isSafe(path: string): boolean {
  if (!path.startsWith("/") || path.startsWith("//")) return false;
  if (path.length > MAX_LENGTH || FORBIDDEN.test(path)) return false;
  return !AUTH_PAGE.test(path);
}

export function parseReturnPath(raw: unknown): ReturnPath {
  if (typeof raw !== "string" || !isSafe(raw)) return DEFAULT_RETURN_PATH;
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return DEFAULT_RETURN_PATH;
  }
  // An encoded slash, backslash or control character must not decode into a host or an auth page.
  if (!isSafe(decoded)) return DEFAULT_RETURN_PATH;
  // Last guard: the path must still resolve to this origin.
  const base = "http://return-path.invalid";
  if (new URL(raw, base).origin !== base) return DEFAULT_RETURN_PATH;
  return raw as ReturnPath;
}

/** `/sign-in` or `/sign-up` link that returns to `from`. Leaves `next` off when there is nowhere to return to. */
export function authHref(page: "/sign-in" | "/sign-up", from: string | null | undefined): string {
  const next = parseReturnPath(from);
  return next === DEFAULT_RETURN_PATH ? page : `${page}?next=${encodeURIComponent(next)}`;
}
