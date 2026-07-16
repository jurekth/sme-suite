import { z } from "zod";

export const bullboardSchema = {
  // Bull Board debug dashboard. When BULLBOARD_PASSWORD is unset the dashboard
  // is not mounted at all, so it is never exposed without credentials.
  BULLBOARD_USER: z.string().min(1).default("admin"),
  BULLBOARD_PASSWORD: z.string().min(1).optional(),
};
