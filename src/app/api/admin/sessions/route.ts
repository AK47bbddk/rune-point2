import { NextRequest, NextResponse } from "next/server";
import { requireInstructor, requireUser, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const auth = await requireUser();
  if (!isSessionData(auth)) return auth;

  const sessions = await db.classSession.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
    include: { _count: { select: { attendanceRecords: true } } },
  });
  return NextResponse.json(sessions);
}

export async function POST(req: NextRequest) {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const { name } = await req.json();
  if (!name) return NextResponse.json({ error: "name は必須です" }, { status: 400 });

  const session = await db.classSession.create({
    data: { name, instructorId: auth.userId, attendanceOpen: false },
  });
  return NextResponse.json(session, { status: 201 });
}