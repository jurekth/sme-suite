import { z } from "zod";

export const CrmOriginInputSchema = z.object({
  provider: z.string().trim().min(1).max(80),
  kind: z.string().trim().min(1).max(80),
  externalId: z.string().trim().max(255).optional(),
  metadata: z.record(z.string(), z.unknown()).default({}),
});
export type CrmOriginInput = z.infer<typeof CrmOriginInputSchema>;
