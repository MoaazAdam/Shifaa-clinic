import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/auth";
import {
  buildPatientCookieOptions,
  isGoogleOAuthConfigured,
  signPatientSessionToken,
} from "@/lib/patient-auth";
import { verifySameOrigin } from "@/lib/security";

const demoSignInSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().min(2).max(80).optional(),
});

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  if (!isDemoMode() || isGoogleOAuthConfigured()) {
    return NextResponse.json(
      { error: "Demo Google sign-in is disabled" },
      { status: 403 }
    );
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = demoSignInSchema.safeParse(body);
  const email = (
    parsed.success && parsed.data.email ? parsed.data.email : "patient.demo@gmail.com"
  )
    .trim()
    .toLowerCase();
  const name = (
    parsed.success && parsed.data.name ? parsed.data.name : "Omar Hassan"
  ).trim();

  const patient = await prisma.patientUser.upsert({
    where: { email },
    create: {
      email,
      name,
      avatarUrl: null,
    },
    update: { name },
  });

  const token = signPatientSessionToken({
    userId: patient.id,
    email: patient.email,
    name: patient.name,
    avatarUrl: patient.avatarUrl,
  });

  const res = NextResponse.json({
    patient: {
      userId: patient.id,
      email: patient.email,
      name: patient.name,
      avatarUrl: patient.avatarUrl,
    },
  });
  res.cookies.set({
    ...buildPatientCookieOptions(request),
    value: token,
  });
  return res;
}
