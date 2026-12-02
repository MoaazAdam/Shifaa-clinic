import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/auth";
import { getPatientSession, isGoogleOAuthConfigured } from "@/lib/patient-auth";

export async function GET() {
  const patient = await getPatientSession();
  const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim() || null;

  return NextResponse.json({
    patient,
    googleClientId,
    googleConfigured: isGoogleOAuthConfigured(),
    demoMode: isDemoMode(),
  });
}
