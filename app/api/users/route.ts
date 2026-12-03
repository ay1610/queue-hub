import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { recipientFilter } from "@/lib/recommendation-recipients";
import { headers } from "next/headers";

// GET /api/users
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // Guests are outside Recommendations: nobody to send to, and Guests and the House account are not listed.
  if (session.user.isAnonymous) {
    return NextResponse.json({ users: [] });
  }
  const users = await prisma.user.findMany({
    where: { AND: [recipientFilter, { id: { not: session.user.id } }] },
    select: {
      id: true,
      name: true,
      image: true,
    },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ users });
}
