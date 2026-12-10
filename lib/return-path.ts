/**
 * Where to send a visitor after they sign in.
 *
 *   signInHref("/movie/550")          -> "/sign-in?next=%2Fmovie%2F550"
 *   safeReturnPath("/movie/550")      -> "/movie/550"
 *   safeReturnPath("https://evil.io") -> "/"
 *
 * `next` arrives from the address bar, so only a path on this site is kept. Anything else
 * (another origin, a protocol-relative "//host", a backslash trick) falls back to "/".
 */
export function safeReturnPath(raw: string | null | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return "/";
  // Control characters can turn "/\t/host" into "//host" in some browsers.
  if (/[\u0000-\u001f\u007f]/.test(raw)) return "/";
  return raw;
}

/** The sign-in page, set to come back to `returnTo` afterwards. */
export function signInHref(returnTo?: string): string {
  const path = safeReturnPath(returnTo);
  return path === "/" ? "/sign-in" : `/sign-in?next=${encodeURIComponent(path)}`;
}
