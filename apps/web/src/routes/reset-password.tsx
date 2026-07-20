import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";

export const Route = createFileRoute("/reset-password")({
  validateSearch: z.object({
    token: z.string().optional(),
    error: z.string().optional(),
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const search = Route.useSearch();
  return (
    <div className="flex min-h-full w-full items-center justify-center bg-layer-1 p-4">
      <ResetPasswordForm token={search.token} error={search.error} />
    </div>
  );
}
