import crypto from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const PATIENT_SESSION_COOKIE = "shifaa_patient_session";
export const OAUTH_STATE_COOKIE = "shifaa_oauth_state";
const PATIENT_SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

export interface PatientSessionPayload {
  userId: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  exp: number;
}

function getAuthSecret(): string {
  return process.env.SESSION_SECRET || "shifaa-demo-session-secret-change-me-in-production-2026";
}

export function getAppUrl(request?: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  if (request) {
    try {
      return new URL(request.url).origin;
    } catch {
      // fall through
    }
  }
  return "http://localhost:3000";
}

export function isHttpsRequest(request?: Request): boolean {
  if (request) {
    const proto = request.headers.get("x-forwarded-proto");
    if (proto) return proto === "https";
    try {
      return new URL(request.url).protocol === "https:";
    } catch {
      return false;
    }
  }
  return process.env.NODE_ENV === "production";
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export function signPatientSessionToken(
  payload: Omit<PatientSessionPayload, "exp">
): string {
  const fullPayload: PatientSessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + PATIENT_SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyPatientSessionToken(
  token: string | undefined
): PatientSessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as PatientSessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getPatientSession(): Promise<PatientSessionPayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(PATIENT_SESSION_COOKIE)?.value;
  const session = verifyPatientSessionToken(raw);
  if (!session) return null;

  const user = await prisma.patientUser.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, name: true, avatarUrl: true },
  });
  if (!user) return null;

  return {
    userId: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    exp: session.exp,
  };
}

export function buildPatientCookieOptions(request?: Request) {
  return {
    name: PATIENT_SESSION_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: PATIENT_SESSION_TTL_SECONDS,
  };
}
