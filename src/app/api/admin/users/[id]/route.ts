import { NextRequest, NextResponse } from "next/server";
import { requireInstructor, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const { id } = await params;
  const { pin, displayName } = await req.json();
  const data: Record<string, string> = {};
  if (displayName) data.displayName = displayName;
  if (pin) data.pinHash = await bcrypt.hash(String(pin), 10);

  const user = await db.user.update({ where: { id }, data });
  return NextResponse.json({ id: user.id, displayName: user.displayName });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const { id } = await params;
  await db.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}