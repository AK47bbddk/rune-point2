import { NextRequest, NextResponse } from "next/server";
import { requireInstructor, isSessionData } from "@/lib/auth";
import { changePoints } from "@/lib/points";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const { id } = await params;
  const { delta, reason } = await req.json();

  if (!delta || delta === 0) {
    return NextResponse.json({ error: "delta は 0 以外の整数を指定してください" }, { status: 400 });
  }

  await changePoints(id, delta, reason ?? "BONUS", undefined, auth.userId);
  return NextResponse.json({ ok: true });
}