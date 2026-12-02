import { NextRequest, NextResponse } from "next/server";
import { verifySameOrigin } from "@/lib/security";
import { getAdminSession } from "@/lib/auth";
import { BookingError } from "@/lib/appointments";

export function csrfGuard(request: NextRequest): NextResponse | null {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Cross-origin request blocked", code: "CSRF_FORBIDDEN" },
      { status: 403 }
    );
  }
  return null;
}

export async function requireAdminApi() {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      response: NextResponse.json({ error: "Unauthorized", code: "UNAUTHORIZED" }, { status: 401 }),
    };
  }
  return { session, response: null };
}

export function handleApiError(error: unknown) {
  if (error instanceof BookingError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status }
    );
  }
  console.error("API error:", error);
  return NextResponse.json(
    { error: "Internal server error", code: "INTERNAL_ERROR" },
    { status: 500 }
  );
}
