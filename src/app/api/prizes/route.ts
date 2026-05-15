import { NextRequest, NextResponse } from "next/server";
import { requireUser, requireInstructor, isSessionData } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const auth = await requireUser();
  if (!isSessionData(auth)) return auth;

  const prizes = await db.prize.findMany({
    where: { active: true },
    orderBy: { cost: "asc" },
  });
  return NextResponse.json(prizes);
}

export async function POST(req: NextRequest) {
  const auth = await requireInstructor();
  if (!isSessionData(auth)) return auth;

  const { name, description, cost, stock } = await req.json();
  if (!name || !cost || stock === undefined) {
    return NextResponse.json({ error: "name, cost, stock は必須です" }, { status: 400 });
  }

  const prize = await db.prize.create({ data: { name, description, cost, stock } });
  return NextResponse.json(prize, { status: 201 });
}