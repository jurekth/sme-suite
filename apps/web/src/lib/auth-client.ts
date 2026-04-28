import { env } from "@sme-suite/env/web";
import { createAuthClient } from "better-auth/react";
import { stripeClient } from "@better-auth/stripe/client";

export const authClient = createAuthClient({
  baseURL: env.VITE_SERVER_URL,
  plugins: [
    stripeClient({
      subscription: true,
    }),
  ],
  fetchOptions: {
    cache: "reload",
    credentials: "include",
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
});