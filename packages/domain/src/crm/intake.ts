import { z } from "zod";
import { ProjectIdSchema } from "../ids";
import { ContactCompanyNameSchema, ContactDisplayNameSchema } from "./contact";
import { ContactPointInputSchema } from "./contact-point";
import { CrmOriginInputSchema } from "./origin";

export const CrmIntakeInputSchema = z.object({
  projectId: ProjectIdSchema,
  idempotencyKey: z.string().trim().min(1).max(255),
  source: CrmOriginInputSchema,
  contact: z.object({
    displayName: ContactDisplayNameSchema.optional(),
    companyName: ContactCompanyNameSchema.optional(),
    contactPoints: z.array(ContactPointInputSchema).max(20).default([]),
  }),
  activity: z.object({
    summary: z.string().trim().min(1).max(2_000),
    occurredAt: z.date().default(() => new Date()),
  }),
});
export type CrmIntakeInput = z.infer<typeof CrmIntakeInputSchema>;
