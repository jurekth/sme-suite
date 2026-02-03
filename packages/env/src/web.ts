import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    VITE_SERVER_URL: z.string(),
    VITE_PUBLIC_DOMAIN: z.string().default("127.0.0.1.nip.io"), // Domain for published sites: <slug>.<domain>
  },

  runtimeEnv: (import.meta as any).env,
  emptyStringAsUndefined: true,
});
