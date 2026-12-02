import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, OTP_CHALLENGE_COOKIE } from "@/lib/auth";
import { csrfGuard } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const response = NextResponse.json({ ok: true });
  response.cookies.delete(ADMIN_SESSION_COOKIE);
  response.cookies.delete(OTP_CHALLENGE_COOKIE);
  return response;
}
