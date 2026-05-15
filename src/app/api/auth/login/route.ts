import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  if (!username || !password) {
    return NextResponse.json({ error: "ユーザーネームとパスワードを入力してください" }, { status: 400 });
  }

  // username フィールドで検索、なければ id フィールドで検索（講師対応）
  const user =
    (await db.user.findUnique({ where: { username } })) ??
    (await db.user.findUnique({ where: { id: username } }));

  if (!user || !(await bcrypt.compare(String(password), user.pinHash))) {
    return NextResponse.json({ error: "ユーザーネームまたはパスワードが正しくありません" }, { status: 401 });
  }

  const session = await getSession();
  session.userId = user.id;
  session.role = user.role;
  await session.save();

  return NextResponse.json({ userId: user.id, role: user.role, displayName: user.displayName });
}