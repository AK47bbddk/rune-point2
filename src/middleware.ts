import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  // Server ComponentのlayoutでcurrentPathを読めるように
  res.headers.set("x-pathname", req.nextUrl.pathname + req.nextUrl.search);
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};