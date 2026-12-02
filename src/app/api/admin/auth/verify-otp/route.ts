import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyOtpSchema } from "@/lib/validation";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  OTP_CHALLENGE_COOKIE,
  verifyOtpChallengeToken,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { csrfGuard } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const ip = getClientIp(request);
  const rate = checkRateLimit(`admin-otp:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts. Please wait a minute.", code: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const challengeToken = request.cookies.get(OTP_CHALLENGE_COOKIE)?.value;
    if (!challengeToken) {
      return NextResponse.json(
        { error: "Verification session expired. Please sign in again.", code: "OTP_EXPIRED" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = verifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid 6-digit code" },
        { status: 400 }
      );
    }

    const verified = verifyOtpChallengeToken(challengeToken, parsed.data.otp);
    if (!verified) {
      return NextResponse.json(
        { error: "Incorrect or expired verification code", code: "INVALID_OTP" },
        { status: 401 }
      );
    }

    const user = await prisma.adminUser.findUnique({
      where: { id: verified.userId },
    });

    if (!user || !user.isActive) {
      return NextResponse.json({ error: "Account unavailable" }, { status: 403 });
    }

    await prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const sessionToken = createAdminSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const response = NextResponse.json({
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        nameAr: user.nameAr,
        nameEn: user.nameEn,
        role: user.role,
      },
    });

    response.cookies.delete(OTP_CHALLENGE_COOKIE);
    response.cookies.set(ADMIN_SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 8 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
