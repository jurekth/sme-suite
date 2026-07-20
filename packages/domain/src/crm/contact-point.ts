import { z } from "zod";

export const ContactPointKindSchema = z.enum(["email", "phone"]);
export type ContactPointKind = z.infer<typeof ContactPointKindSchema>;

export const ContactPointInputSchema = z.object({
  kind: ContactPointKindSchema,
  value: z.string().trim().min(1).max(320),
  isPrimary: z.boolean().default(false),
}).superRefine((point, context) => {
  if (point.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(point.value)) {
    context.addIssue({ code: "custom", path: ["value"], message: "Enter a valid email address" });
  }
  if (point.kind === "phone" && normalizePhone(point.value).length < 3) {
    context.addIssue({ code: "custom", path: ["value"], message: "Enter a valid phone number" });
  }
});
export type ContactPointInput = z.infer<typeof ContactPointInputSchema>;

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizePhone(value: string): string {
  const trimmed = value.trim();
  const hasLeadingPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  return hasLeadingPlus ? `+${digits}` : digits;
}

export function normalizeContactPoint(kind: ContactPointKind, value: string): string {
  return kind === "email" ? normalizeEmail(value) : normalizePhone(value);
}
