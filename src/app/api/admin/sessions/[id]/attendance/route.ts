import { NextResponse } from "next/server";
import { requireInstructor, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const { id } = await params;
  const records = await db.attendanceRecord.findMany({
    where: { sessionId: id },
    include: {
      user: {
        select: { id: true, username: true, studentId: true, displayName: true },
      },
    },
    orderBy: { recordedAt: "asc" },
  });

  return NextResponse.json(records);
}