import { NextRequest, NextResponse } from "next/server";
import { requireUser, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser();
  if (!isSessionData(auth)) return auth;

  const { id } = await params;
  const event = await db.bettingEvent.findUnique({
    where: { id },
    include: { bets: { select: { option: true, amount: true, userId: true } } },
  });
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const totalA = event.bets.filter((b) => b.option === "A").reduce((s, b) => s + b.amount, 0);
  const totalB = event.bets.filter((b) => b.option === "B").reduce((s, b) => s + b.amount, 0);
  const myBet = event.bets.find((b) => b.userId === auth.userId);

  return NextResponse.json({
    ...event,
    bets: undefined,
    totalA,
    totalB,
    myBet: myBet ? { option: myBet.option, amount: myBet.amount } : null,
  });
}