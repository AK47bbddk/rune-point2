import { NextRequest, NextResponse } from "next/server";
import { requireInstructor, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const { id } = await params;
  const event = await db.bettingEvent.findUnique({ where: { id } });
  if (!event || event.status !== "OPEN") {
    return NextResponse.json({ error: "OPENのイベントのみロックできます" }, { status: 400 });
  }

  const updated = await db.bettingEvent.update({
    where: { id },
    data: { status: "LOCKED", lockedAt: new Date() },
  });
  return NextResponse.json(updated);
}