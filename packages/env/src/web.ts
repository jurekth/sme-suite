import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    VITE_SERVER_URL: z.string(),
    VITE_PUBLIC_DOMAIN: z.string().default("localhost"),
    VITE_STRIPE_PUBLISHABLE_KEY: z.string().min(1),
  },

  runtimeEnv: (import.meta as any).env,
  emptyStringAsUndefined: true,
});