import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { deleteStaleGuests } from "@/lib/guest-cleanup";
import { deleteStaleApiLimits } from "@/lib/api-rate-limit";

function isAuthorized(request: NextRequest, secret: string): boolean {
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

// Vercel Cron calls this daily (see vercel.json) with `Authorization: Bearer $CRON_SECRET`.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET is not configured" }, { status: 500 });
  }
  if (!isAuthorized(request, secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const deleted = await deleteStaleGuests(prisma);
    const rateLimitRows = await deleteStaleApiLimits(prisma);
    return NextResponse.json({ deleted, rateLimitRows });
  } catch (error) {
    console.error("cleanup-guests failed", error);
    return NextResponse.json({ error: "Cleanup failed" }, { status: 500 });
  }
}
