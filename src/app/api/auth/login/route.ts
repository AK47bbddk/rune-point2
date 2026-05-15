import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  const { id, pin } = await req.json();
  if (!id || !pin) {
    return NextResponse.json({ error: "IDとPINを入力してください" }, { status: 400 });
  }

  const user = await db.user.findUnique({ where: { id } });
  if (!user || !(await bcrypt.compare(String(pin), user.pinHash))) {
    return NextResponse.json({ error: "IDまたはPINが正しくありません" }, { status: 401 });
  }

  const session = await getSession();
  session.userId = user.id;
  session.role = user.role;
  await session.save();

  return NextResponse.json({ userId: user.id, role: user.role, displayName: user.displayName });
}
