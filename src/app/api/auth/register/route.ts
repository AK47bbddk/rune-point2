import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { changePoints } from "@/lib/points";
import bcrypt from "bcryptjs";

const REGISTER_BONUS = 500;

export async function POST(req: NextRequest) {
  const { studentId, realName, username, password } = await req.json();

  if (!studentId || !realName || !username || !password) {
    return NextResponse.json({ error: "すべての項目を入力してください" }, { status: 400 });
  }
  if (password.length < 4) {
    return NextResponse.json({ error: "パスワードは4文字以上にしてください" }, { status: 400 });
  }

  const existing = await db.user.findUnique({ where: { username } });
  if (existing) {
    return NextResponse.json({ error: "そのユーザーネームは既に使われています" }, { status: 409 });
  }

  const pinHash = await bcrypt.hash(String(password), 10);
  const user = await db.user.create({
    data: {
      displayName: realName,
      username,
      studentId,
      pinHash,
      role: "STUDENT",
    },
  });

  await changePoints(user.id, REGISTER_BONUS, "BONUS", undefined, undefined);

  const session = await getSession();
  session.userId = user.id;
  session.role = user.role;
  await session.save();

  return NextResponse.json({
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    bonusPoints: REGISTER_BONUS,
  }, { status: 201 });
}