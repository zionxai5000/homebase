import { NextResponse } from "next/server";

/** A relative Location only. Host headers are not used, so they cannot steer the redirect. */
export function redirectTo(_request: Request, path: string, status = 303) {
  const safe = path.startsWith("/") && !path.startsWith("//") ? path : "/";
  return new NextResponse(null, { status, headers: { Location: safe } });
}
