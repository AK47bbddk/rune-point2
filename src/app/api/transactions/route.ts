import { NextResponse } from "next/server";
import { requireUser, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireUser();
  if (!isSessionData(auth)) return auth;

  const txs = await db.pointTransaction.findMany({
    where: { userId: auth.userId },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return NextResponse.json(txs);
}
