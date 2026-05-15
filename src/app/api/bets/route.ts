import { NextRequest, NextResponse } from "next/server";
import { requireUser, requireInstructor, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireUser();
  if (!isSessionData(auth)) return auth;

  const events = await db.bettingEvent.findMany({
    where: { status: { in: ["OPEN", "LOCKED"] } },
    include: {
      bets: { select: { option: true, amount: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const result = events.map((e) => {
    const totalA = e.bets.filter((b) => b.option === "A").reduce((s, b) => s + b.amount, 0);
    const totalB = e.bets.filter((b) => b.option === "B").reduce((s, b) => s + b.amount, 0);
    return { ...e, bets: undefined, totalA, totalB };
  });

  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const { title, description, optionALabel, optionBLabel, sessionId } = await req.json();
  if (!title || !optionALabel || !optionBLabel) {
    return NextResponse.json({ error: "title, optionALabel, optionBLabel は必須です" }, { status: 400 });
  }

  const event = await db.bettingEvent.create({
    data: { title, description, optionALabel, optionBLabel, sessionId, instructorId: auth.userId },
  });

  return NextResponse.json(event, { status: 201 });
}
