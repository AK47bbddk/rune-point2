import { NextRequest, NextResponse } from "next/server";
import { requireInstructor, isSessionData } from "@/lib/auth";
import { settleBet, cancelBet } from "@/lib/betting";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const { id } = await params;
  const { winningOption, cancel } = await req.json();

  if (cancel) {
    await cancelBet(id);
    return NextResponse.json({ ok: true, action: "canceled" });
  }

  if (!["A", "B", "VOID"].includes(winningOption)) {
    return NextResponse.json({ error: "winningOption は A, B, VOID のいずれかです" }, { status: 400 });
  }

  await settleBet(id, winningOption, auth.userId);
  return NextResponse.json({ ok: true, action: "settled" });
}