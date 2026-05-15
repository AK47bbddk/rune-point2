import { NextRequest, NextResponse } from "next/server";
import { requireUser, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";
import { changePoints } from "@/lib/points";

export async function POST(req: NextRequest) {
  const auth = await requireUser();
  if (!isSessionData(auth)) return auth;

  const { code } = await req.json();
  if (!code) return NextResponse.json({ error: "codeが必要です" }, { status: 400 });

  const session = await db.classSession.findUnique({ where: { id: code } });
  if (!session || !session.attendanceOpen) {
    return NextResponse.json({ error: "有効な出席セッションが見つかりません" }, { status: 404 });
  }

  try {
    await db.attendanceRecord.create({
      data: { sessionId: code, userId: auth.userId },
    });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "";
    if (msg.includes("Unique constraint")) {
      return NextResponse.json({ message: "出席済みです", alreadyRecorded: true });
    }
    throw e;
  }

  const pts = parseInt(process.env.ATTENDANCE_POINTS ?? "10");
  await changePoints(auth.userId, pts, "ATTENDANCE", code);

  return NextResponse.json({ message: "出席を記録しました", points: pts });
}
