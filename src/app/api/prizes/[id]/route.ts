import { NextRequest, NextResponse } from "next/server";
import { requireInstructor, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";
import { changePoints } from "@/lib/points";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const { id } = await params;
  const data = await req.json();
  const prize = await db.prize.update({ where: { id }, data });
  return NextResponse.json(prize);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const { id } = await params;
  await db.prize.update({ where: { id }, data: { active: false } });
  return NextResponse.json({ ok: true });
}