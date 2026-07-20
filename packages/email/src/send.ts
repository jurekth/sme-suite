import type { EmailJob } from "@sme-suite/queue";

import { sendEmail } from "./client";
import { ResetPassword } from "./templates/reset-password";
import { VerifyEmail } from "./templates/verify-email";
import { Welcome } from "./templates/welcome";

export function sendVerificationEmail(params: { to: string; url: string; name?: string }) {
  return sendEmail({
    to: params.to,
    subject: "Confirm your email for Klero",
    react: VerifyEmail({ url: params.url, name: params.name }),
  });
}

export function sendResetPasswordEmail(params: { to: string; url: string; name?: string }) {
  return sendEmail({
    to: params.to,
    subject: "Reset your Klero password",
    react: ResetPassword({ url: params.url, name: params.name }),
  });
}

export function sendWelcomeEmail(params: { to: string; name?: string }) {
  return sendEmail({
    to: params.to,
    subject: "Welcome to Klero",
    react: Welcome({ name: params.name }),
  });
}

/** Dispatch an `email` queue job to the matching template/sender. */
export async function handleEmailJob(data: EmailJob): Promise<void> {
  switch (data.kind) {
    case "verify":
      await sendVerificationEmail({ to: data.to, url: data.url, name: data.recipientName });
      return;
    case "reset-password":
      await sendResetPasswordEmail({ to: data.to, url: data.url, name: data.recipientName });
      return;
    case "welcome":
      await sendWelcomeEmail({ to: data.to, name: data.recipientName });
      return;
  }
}
