import type { QueryClient } from "@tanstack/react-query";

import { authClient } from "@/lib/auth-client";

export const sessionQueryKey = ["auth", "session"] as const;

export async function getCachedSession(queryClient: QueryClient) {
  return queryClient.ensureQueryData({
    queryKey: sessionQueryKey,
    staleTime: 60_000,
    queryFn: async () => {
      const session = await authClient.getSession();
      return session.data ?? null;
    },
  });
}
