import { z } from "zod";

export const emailSchema = {
  RESEND_API_KEY: z.string().min(1),
  EMAIL_FROM: z.string().min(1).default("SME Suite <onboarding@resend.dev>"),
};
