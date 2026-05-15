import { NextRequest, NextResponse } from "next/server";
import { requireInstructor, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function GET() {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const users = await db.user.findMany({
    where: { role: "STUDENT" },
    select: { id: true, studentId: true, displayName: true, username: true, points: true, createdAt: true },
    orderBy: { displayName: "asc" },
  });
  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const { id, displayName, pin } = await req.json();
  if (!id || !displayName || !pin) {
    return NextResponse.json({ error: "id, displayName, pin は必須です" }, { status: 400 });
  }

  const pinHash = await bcrypt.hash(String(pin), 10);
  const user = await db.user.create({
    data: { id, displayName, pinHash, role: "STUDENT" },
  });
  return NextResponse.json({ id: user.id, displayName: user.displayName }, { status: 201 });
}