import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { RequestPasswordResetForm } from "@/features/auth/components/request-password-reset-form";

export const Route = createFileRoute("/forgot-password")({
  validateSearch: z.object({ email: z.string().optional() }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { email } = Route.useSearch();
  return (
    <div className="flex min-h-full w-full items-center justify-center bg-layer-1 p-4">
      <RequestPasswordResetForm initialEmail={email} />
    </div>
  );
}
