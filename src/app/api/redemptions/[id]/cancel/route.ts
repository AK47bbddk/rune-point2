import { NextRequest, NextResponse } from "next/server";
import { requireUser, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";
import { changePoints } from "@/lib/points";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser();
  if (!isSessionData(auth)) return auth;

  const { id } = await params;
  const redemption = await db.prizeRedemption.findUnique({
    where: { id },
    include: { prize: true },
  });

  if (!redemption || redemption.userId !== auth.userId || redemption.status !== "PENDING") {
    return NextResponse.json({ error: "キャンセルできません" }, { status: 400 });
  }

  await db.$transaction([
    db.prizeRedemption.update({ where: { id }, data: { status: "CANCELED" } }),
    db.prize.update({ where: { id: redemption.prizeId }, data: { stock: { increment: 1 } } }),
  ]);

  await changePoints(auth.userId, redemption.prize.cost, "ADJUST", id);
  return NextResponse.json({ ok: true });
}