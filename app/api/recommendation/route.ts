import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

import { auth } from "@/lib/auth";
import { recipientFilter } from "@/lib/recommendation-recipients";
import { headers } from "next/headers";

type Recommendation = {
  id: number;
  fromUserId: string;
  toUserId: string;
  mediaId: number;
  mediaType: string;
  message: string;
  createdAt: Date;
};

// GET /api/recommendation
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const recs = await prisma.recommendation.findMany({
    where: { toUserId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  // Fetch user info for each recommendation
  const recommendations = await Promise.all(
    recs.map(async (rec: Recommendation) => {
      const user = await prisma.user.findUnique({
        where: { id: rec.fromUserId },
        select: { name: true, image: true },
      });
      return {
        ...rec,
        fromUsername: user?.name ?? "Unknown User",
        fromUserImage: user?.image ?? null,
      };
    })
  );
  return NextResponse.json({ recommendations });
}

// POST /api/recommendation
export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { toUserId, mediaId, mediaType, message } = await req.json();
  if (!toUserId || !mediaId || !mediaType || typeof message !== "string") {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (session.user.isAnonymous) {
    return NextResponse.json({ error: "Sign up to send recommendations" }, { status: 403 });
  }
  if (toUserId === session.user.id) {
    return NextResponse.json({ error: "Cannot recommend to yourself" }, { status: 400 });
  }
  // Unknown ids, Guests and the House account all read as "no such recipient".
  const recipient =
    typeof toUserId === "string"
      ? await prisma.user.findFirst({ where: { AND: [recipientFilter, { id: toUserId }] }, select: { id: true } })
      : null;
  if (!recipient) {
    return NextResponse.json({ error: "Recipient not found" }, { status: 404 });
  }

  // Prevent duplicate
  const exists = await prisma.recommendation.findUnique({
    where: {
      fromUserId_toUserId_mediaId_mediaType: {
        fromUserId: session.user.id,
        toUserId,
        mediaId,
        mediaType,
      },
    },
  });
  if (exists) {
    return NextResponse.json({ error: "Already recommended" }, { status: 409 });
  }

  // Create recommendation
  const rec = await prisma.recommendation.create({
    data: {
      fromUserId: session.user.id,
      toUserId,
      mediaId,
      mediaType,
      message,
    },
  });
  return NextResponse.json({ success: true, recommendation: rec });
}
