import { z } from "zod";
import { ContactLifecycleSchema } from "./contact";

export const CrmActivityKindSchema = z.enum([
  "contact_created",
  "inbound_received",
  "note_added",
  "stage_changed",
  "lifecycle_changed",
  "assigned",
  "contact_point_added",
  "contact_point_removed",
  "contact_archived",
  "contact_restored",
]);
export type CrmActivityKind = z.infer<typeof CrmActivityKindSchema>;

export const CrmActivityPayloadSchema = z.union([
  z.object({ type: z.literal("contact_created") }),
  z.object({ type: z.literal("inbound_received"), summary: z.string().max(2_000) }),
  z.object({ type: z.literal("note_added"), body: z.string().min(1).max(5_000) }),
  z.object({ type: z.literal("stage_changed"), from: z.string().nullable(), to: z.string() }),
  z.object({
    type: z.literal("lifecycle_changed"),
    from: ContactLifecycleSchema,
    to: ContactLifecycleSchema,
  }),
  z.object({ type: z.literal("assigned"), userId: z.string().nullable() }),
  z.object({ type: z.literal("contact_point_added"), kind: z.enum(["email", "phone"]) }),
  z.object({ type: z.literal("contact_point_removed"), kind: z.enum(["email", "phone"]) }),
  z.object({ type: z.literal("contact_archived") }),
  z.object({ type: z.literal("contact_restored") }),
]);
export type CrmActivityPayload = z.infer<typeof CrmActivityPayloadSchema>;
