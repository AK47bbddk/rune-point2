import { NextRequest, NextResponse } from "next/server";
import { requireUser, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";
import { changePoints, InsufficientPointsError } from "@/lib/points";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser();
  if (!isSessionData(auth)) return auth;

  const { id } = await params;

  const prize = await db.prize.findUnique({ where: { id } });
  if (!prize || !prize.active) {
    return NextResponse.json({ error: "景品が見つかりません" }, { status: 404 });
  }
  if (prize.stock <= 0) {
    return NextResponse.json({ error: "在庫がありません" }, { status: 400 });
  }

  try {
    await changePoints(auth.userId, -prize.cost, "PRIZE_REDEEM", id);
  } catch (e) {
    if (e instanceof InsufficientPointsError) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    throw e;
  }

  const [, redemption] = await db.$transaction([
    db.prize.update({ where: { id }, data: { stock: { decrement: 1 } } }),
    db.prizeRedemption.create({ data: { prizeId: id, userId: auth.userId } }),
  ]);

  return NextResponse.json(redemption, { status: 201 });
}