import crypto from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const ADMIN_SESSION_COOKIE = "shifaa_admin_session";
export const OTP_CHALLENGE_COOKIE = "shifaa_otp_challenge";

const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "shifaa-dev-session-secret-fallback-key";
}

function getOtpSecret(): string {
  return process.env.OTP_SECRET || "shifaa-dev-otp-secret-fallback-key";
}

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true";
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

function verifySignedToken<T>(token: string, secret: string): T | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const expectedSig = signPayload(payloadB64, secret);

  const a = Buffer.from(sigB64);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as T;
    return parsed;
  } catch {
    return null;
  }
}

export interface OtpChallengePayload {
  userId: string;
  email: string;
  otpHash: string;
  exp: number;
}

export function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtp(userId: string, otp: string): string {
  return crypto.createHmac("sha256", getOtpSecret()).update(`${userId}:${otp}`).digest("hex");
}

export function createOtpChallengeToken(userId: string, email: string, otp: string): string {
  const payload: OtpChallengePayload = {
    userId,
    email,
    otpHash: hashOtp(userId, otp),
    exp: Date.now() + OTP_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = signPayload(payloadB64, getOtpSecret());
  return `${payloadB64}.${sig}`;
}

export function verifyOtpChallengeToken(token: string, otp: string): OtpChallengePayload | null {
  const payload = verifySignedToken<OtpChallengePayload>(token, getOtpSecret());
  if (!payload || payload.exp < Date.now()) {
    return null;
  }
  const candidateHash = hashOtp(payload.userId, otp);
  const a = Buffer.from(candidateHash, "hex");
  const b = Buffer.from(payload.otpHash, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return payload;
}

export interface AdminSessionPayload {
  userId: string;
  email: string;
  role: "ADMIN" | "RECEPTIONIST";
  exp: number;
}

export function createAdminSessionToken(payload: Omit<AdminSessionPayload, "exp">): string {
  const full: AdminSessionPayload = {
    ...payload,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(full)).toString("base64url");
  const sig = signPayload(payloadB64, getSessionSecret());
  return `${payloadB64}.${sig}`;
}

export function verifyAdminSessionToken(token: string): AdminSessionPayload | null {
  const payload = verifySignedToken<AdminSessionPayload>(token, getSessionSecret());
  if (!payload || payload.exp < Date.now()) {
    return null;
  }
  return payload;
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;

  const parsed = verifyAdminSessionToken(token);
  if (!parsed) return null;

  const user = await prisma.adminUser.findUnique({
    where: { id: parsed.userId },
    select: {
      id: true,
      email: true,
      nameAr: true,
      nameEn: true,
      role: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) return null;
  return user;
}
