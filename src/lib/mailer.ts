import nodemailer from "nodemailer";
import { isDemoMode } from "@/lib/auth";

export async function sendAdminOtpEmail(params: {
  toEmail: string;
  recipientName: string;
  otp: string;
}): Promise<{ deliveredVia: "demo" | "smtp" }> {
  if (isDemoMode()) {
    return { deliveredVia: "demo" };
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || "Shifaa Medical Center <noreply@shifaa-clinic.demo>";

  if (!host || !user || !pass) {
    throw new Error("SMTP configuration is missing while DEMO_MODE is false");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to: params.toEmail,
    subject: "Shifaa Medical Center — Staff 2FA Verification Code",
    text: `Hello ${params.recipientName},\n\nYour 6-digit verification code is: ${params.otp}\nIt expires in 5 minutes.\n\nShifaa Medical Center`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #0f766e; margin-top: 0;">Shifaa Medical Center (مركز شفاء الطبي)</h2>
        <p>Hello ${params.recipientName},</p>
        <p>Use the 6-digit verification code below to complete your staff sign-in:</p>
        <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px 20px; background: #f0fdfa; color: #0f766e; border-radius: 8px; text-align: center; margin: 16px 0;">
          ${params.otp}
        </div>
        <p style="color: #64748b; font-size: 13px;">This code expires in 5 minutes.</p>
      </div>
    `,
  });

  return { deliveredVia: "smtp" };
}
