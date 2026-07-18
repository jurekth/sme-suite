import { z } from "zod";

export const ContactLifecycleSchema = z.enum(["lead", "customer", "inactive"]);
export type ContactLifecycle = z.infer<typeof ContactLifecycleSchema>;

export const ContactDisplayNameSchema = z.string().trim().min(1).max(160);
export const ContactCompanyNameSchema = z.string().trim().max(160);
export const ContactNoteBodySchema = z.string().trim().min(1).max(5_000);
