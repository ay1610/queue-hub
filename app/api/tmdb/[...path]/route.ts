import { NextRequest, NextResponse } from "next/server";
import { limitByIp } from "@/lib/api-rate-limit";

// Read-only TMDB proxy so the browser never holds the TMDB credential.
const ALLOWED_ROOTS = new Set(["movie", "tv", "search", "trending", "genre", "watch", "person"]);
// TMDB decodes %2F in paths, so a segment like "../configuration" would escape the allowlist.
const SEGMENT = /^[A-Za-z0-9_-]+$/;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  if (!ALLOWED_ROOTS.has(path[0]) || !path.every((s) => SEGMENT.test(s))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Open to signed-out visitors, so each IP gets a budget for the TMDB key.
  const limited = await limitByIp(request, "tmdb");
  if (limited) return limited;

  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "TMDB is not configured" }, { status: 500 });
  }

  const baseUrl = process.env.TMDB_URL || "https://api.themoviedb.org/3";
  const endpoint = path.map(encodeURIComponent).join("/");
  const res = await fetch(`${baseUrl}/${endpoint}${request.nextUrl.search}`, {
    headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" },
  });

  return new NextResponse(res.body, {
    status: res.status,
    headers: { "Content-Type": res.headers.get("Content-Type") ?? "application/json" },
  });
}
