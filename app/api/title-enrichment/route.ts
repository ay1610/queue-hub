import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { enrichTitles } from "@/lib/title-enrichment/enrich";
import { MAX_TITLES_PER_REQUEST } from "@/lib/title-enrichment/types";
import { limitByIp } from "@/lib/api-rate-limit";

const BodySchema = z.object({
  titles: z
    .array(
      z.object({
        id: z.number().int().positive(),
        mediaType: z.enum(["movie", "tv"]),
      })
    )
    .min(1)
    .max(MAX_TITLES_PER_REQUEST),
});

const fail = (status: number, code: string, error: string) =>
  NextResponse.json({ error, code, timestamp: new Date().toISOString() }, { status });

/**
 * Thin adapter over `enrichTitles`: body validation, JSON. Returns `{ data: EnrichmentByTitle }`.
 *
 * Open to signed-out callers on purpose. It reads public IMDb facts (runtime, rating), and a
 * shared Title link must render for someone with no session. The sibling `/api/tmdb` proxy is
 * open the same way. The cost per call is bounded by the schema: at most
 * `MAX_TITLES_PER_REQUEST` Titles, each one TMDB id lookup plus two indexed reads, and the
 * caller's IP is rate limited (`API_LIMITS.enrichment`). Every
 * endpoint that writes or reads a user's data still checks the session.
 */
export async function POST(request: NextRequest) {
  const limited = await limitByIp(request, "enrichment");
  if (limited) return limited;

  try {
    const body = BodySchema.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return fail(
        400,
        "INVALID_TITLES",
        `titles must be 1 to ${MAX_TITLES_PER_REQUEST} entries of { id: positive integer, mediaType: "movie" | "tv" }`
      );
    }

    const data = await enrichTitles(body.data.titles);
    return NextResponse.json({ data, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error("Title Enrichment API Error:", error);
    return fail(500, "INTERNAL_ERROR", "Internal server error occurred while enriching titles");
  }
}
