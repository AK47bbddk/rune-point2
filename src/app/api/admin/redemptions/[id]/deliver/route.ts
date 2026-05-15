import { NextRequest, NextResponse } from "next/server";
import { requireInstructor, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const { id } = await params;
  const redemption = await db.prizeRedemption.findUnique({ where: { id } });
  if (!redemption || redemption.status !== "PENDING") {
    return NextResponse.json({ error: "PENDINGの交換申請が見つかりません" }, { status: 404 });
  }

  const updated = await db.prizeRedemption.update({
    where: { id },
    data: { status: "DELIVERED", deliveredAt: new Date(), deliveredByUserId: auth.userId },
  });
  return NextResponse.json(updated);
}