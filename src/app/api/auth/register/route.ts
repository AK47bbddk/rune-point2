import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  const { studentId, realName, username, password } = await req.json();

  if (!realName || !username || !password) {
    return NextResponse.json({ error: "本名・ユーザーネーム・パスワードは必須です" }, { status: 400 });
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
      studentId: studentId || null,
      pinHash,
      role: "STUDENT",
    },
  });

  return NextResponse.json({ id: user.id, username: user.username, displayName: user.displayName }, { status: 201 });
}