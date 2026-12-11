// Server-only: per-IP limits for the public API routes that spend the TMDB key.
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import type { PrismaClient } from "@prisma/client";
import prisma from "@/lib/prisma";

/**
 * Fixed windows, in seconds. A heavy human session (home, 8 trending scrolls, a title page, a
 * search, the watch list) made 17 TMDB proxy calls and 3 enrichment calls in a minute, so
 * these leave about 7x headroom while stopping a script.
 */
export const API_LIMITS = {
  tmdb: { window: 60, max: 120 },
  enrichment: { window: 60, max: 60 },
} as const satisfies Record<string, { window: number; max: number }>;

export type ApiBucket = keyof typeof API_LIMITS;

// Shares better-auth's `rateLimit` table. Its keys are `<ip><path>`, so this prefix never collides.
const KEY_PREFIX = "api:";

/** On Vercel the first `x-forwarded-for` entry is the client: the edge overwrites the header. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

/**
 * Counts this request in the caller's window. Returns a 429 response once the caller is over the
 * limit, or null to go on. One upsert per request, so instances racing on the same key cannot
 * both slip under the limit.
 *
 * Fails open: the limit protects quota, not data, so a database error must not stop browsing.
 */
export async function limitByIp(request: Request, bucket: ApiBucket): Promise<NextResponse | null> {
  const { window, max } = API_LIMITS[bucket];
  const now = BigInt(Date.now());
  const windowStart = now - BigInt(window * 1000);
  const key = `${KEY_PREFIX}${bucket}:${clientIp(request)}`;

  try {
    const [row] = await prisma.$queryRaw<{ count: number; lastRequest: bigint }[]>`
      INSERT INTO "rateLimit" (id, key, count, "lastRequest")
      VALUES (${randomUUID()}, ${key}, 1, ${now})
      ON CONFLICT (key) DO UPDATE SET
        count = CASE WHEN "rateLimit"."lastRequest" <= ${windowStart} THEN 1 ELSE "rateLimit".count + 1 END,
        "lastRequest" = CASE WHEN "rateLimit"."lastRequest" <= ${windowStart} THEN ${now} ELSE "rateLimit"."lastRequest" END
      RETURNING count, "lastRequest"`;
    if (row.count <= max) return null;

    const resetMs = Number(row.lastRequest) + window * 1000 - Number(now);
    return NextResponse.json(
      { error: "Too many requests", code: "RATE_LIMITED", timestamp: new Date().toISOString() },
      { status: 429, headers: { "Retry-After": String(Math.max(1, Math.ceil(resetMs / 1000))) } }
    );
  } catch (error) {
    console.error("[rate-limit] check failed, letting the request through", bucket, error);
    return null;
  }
}

/** Deletes API windows idle for a day. Each client IP leaves one row per bucket. */
export async function deleteStaleApiLimits(
  db: Pick<PrismaClient, "rateLimit">,
  now: Date = new Date()
): Promise<number> {
  const cutoff = BigInt(now.getTime() - 24 * 60 * 60 * 1000);
  const { count } = await db.rateLimit.deleteMany({
    where: { key: { startsWith: KEY_PREFIX }, lastRequest: { lt: cutoff } },
  });
  return count;
}
