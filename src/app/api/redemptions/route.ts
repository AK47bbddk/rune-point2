import { NextResponse } from "next/server";
import { requireUser, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireUser();
  if (!isSessionData(auth)) return auth;

  const redemptions = await db.prizeRedemption.findMany({
    where: { userId: auth.userId },
    include: { prize: { select: { name: true, cost: true } } },
    orderBy: { requestedAt: "desc" },
  });
  return NextResponse.json(redemptions);
}
