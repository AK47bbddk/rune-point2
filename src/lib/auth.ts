import { getSession, SessionData } from "./session";
import { NextResponse } from "next/server";

export async function requireUser(): Promise<SessionData | NextResponse> {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return { userId: session.userId, role: session.role };
}

export async function requireInstructor(): Promise<SessionData | NextResponse> {
  const session = await getSession();
  if (!session.userId || session.role !== "INSTRUCTOR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return { userId: session.userId, role: session.role };
}

export function isSessionData(val: SessionData | NextResponse): val is SessionData {
  return "userId" in val;
}
