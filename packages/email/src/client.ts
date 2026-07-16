import { render } from "@react-email/render";
import type { ReactElement } from "react";
import { Resend } from "resend";

import { env } from "@sme-suite/env/server";

const resend = new Resend(env.RESEND_API_KEY);

export interface SendEmailParams {
  to: string;
  subject: string;
  react: ReactElement;
}

/**
 * Render a React Email template to HTML and dispatch it through Resend.
 * Returns the Resend message id on success; throws on API error so the
 * BullMQ worker can retry the job.
 */
export async function sendEmail({ to, subject, react }: SendEmailParams): Promise<string> {
  const [html, text] = await Promise.all([render(react), render(react, { plainText: true })]);

  const { data, error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    to,
    subject,
    html,
    text,
  });

  if (error) {
    throw new Error(`Resend send failed: ${error.name}: ${error.message}`);
  }

  return data?.id ?? "";
}
