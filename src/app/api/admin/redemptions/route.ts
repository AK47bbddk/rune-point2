import { NextResponse } from "next/server";
import { requireInstructor, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const redemptions = await db.prizeRedemption.findMany({
    where: { status: "PENDING" },
    include: {
      user: { select: { displayName: true } },
      prize: { select: { name: true, cost: true } },
    },
    orderBy: { requestedAt: "asc" },
  });
  return NextResponse.json(redemptions);
}
