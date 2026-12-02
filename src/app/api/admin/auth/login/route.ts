import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { adminLoginSchema } from "@/lib/validation";
import {
  createOtpChallengeToken,
  generateSixDigitOtp,
  isDemoMode,
  OTP_CHALLENGE_COOKIE,
} from "@/lib/auth";
import { sendAdminOtpEmail } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { csrfGuard } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  const csrf = csrfGuard(request);
  if (csrf) return csrf;

  const ip = getClientIp(request);
  const rate = checkRateLimit(`admin-login:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute.", code: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const user = await prisma.adminUser.findUnique({
      where: { email: parsed.data.email },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Invalid email or password", code: "INVALID_CREDENTIALS" },
        { status: 401 }
      );
    }

    const validPassword = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!validPassword) {
      return NextResponse.json(
        { error: "Invalid email or password", code: "INVALID_CREDENTIALS" },
        { status: 401 }
      );
    }

    const otp = generateSixDigitOtp();
    const challengeToken = createOtpChallengeToken(user.id, user.email, otp);
    const delivery = await sendAdminOtpEmail({
      toEmail: user.email,
      recipientName: user.nameEn,
      otp,
    });

    const response = NextResponse.json({
      requiresOtp: true,
      email: user.email,
      deliveredVia: delivery.deliveredVia,
      ...(isDemoMode() ? { demoOtp: otp } : {}),
    });

    response.cookies.set(OTP_CHALLENGE_COOKIE, challengeToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 5 * 60,
    });

    return response;
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
