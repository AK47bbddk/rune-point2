import { NextResponse } from "next/server";
import { requireInstructor, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const events = await db.bettingEvent.findMany({
    include: {
      bets: { select: { option: true, amount: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  const result = events.map((e) => {
    const totalA = e.bets.filter((b) => b.option === "A").reduce((s, b) => s + b.amount, 0);
    const totalB = e.bets.filter((b) => b.option === "B").reduce((s, b) => s + b.amount, 0);
    return { ...e, bets: undefined, totalA, totalB };
  });

  return NextResponse.json(result);
}
