import { NextRequest, NextResponse } from "next/server";
import { buildPatientCookieOptions } from "@/lib/patient-auth";
import { verifySameOrigin } from "@/lib/security";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set({
    ...buildPatientCookieOptions(request),
    value: "",
    maxAge: 0,
  });
  return res;
}
