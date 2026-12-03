import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { enrichTitles } from "@/lib/title-enrichment/enrich";
import { MAX_TITLES_PER_REQUEST } from "@/lib/title-enrichment/types";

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

/** Thin adapter over `enrichTitles`: auth, body validation, JSON. Returns `{ data: EnrichmentByTitle }`. */
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return fail(401, "AUTH_REQUIRED", "Unauthorized access. Please authenticate.");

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
