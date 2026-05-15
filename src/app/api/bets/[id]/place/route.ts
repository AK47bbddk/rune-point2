import { NextRequest, NextResponse } from "next/server";
import { requireUser, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";
import { changePoints, InsufficientPointsError } from "@/lib/points";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser();
  if (!isSessionData(auth)) return auth;

  const { id } = await params;
  const { option, amount } = await req.json();

  if (!["A", "B"].includes(option) || !amount || amount <= 0) {
    return NextResponse.json({ error: "option(A/B)とamount(正の整数)が必要です" }, { status: 400 });
  }

  const event = await db.bettingEvent.findUnique({ where: { id } });
  if (!event || event.status !== "OPEN") {
    return NextResponse.json({ error: "受付中のイベントではありません" }, { status: 400 });
  }

  const existing = await db.bet.findUnique({ where: { eventId_userId: { eventId: id, userId: auth.userId } } });
  if (existing && existing.option !== option) {
    return NextResponse.json({ error: "同一イベントで別オプションには賭けられません" }, { status: 400 });
  }

  try {
    await changePoints(auth.userId, -amount, "BET_PLACED", id);
  } catch (e) {
    if (e instanceof InsufficientPointsError) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    throw e;
  }

  if (existing) {
    await db.bet.update({
      where: { eventId_userId: { eventId: id, userId: auth.userId } },
      data: { amount: existing.amount + amount },
    });
  } else {
    await db.bet.create({ data: { eventId: id, userId: auth.userId, option, amount } });
  }

  return NextResponse.json({ ok: true });
}