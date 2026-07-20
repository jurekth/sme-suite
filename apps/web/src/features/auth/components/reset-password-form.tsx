import { zodResolver } from "@hookform/resolvers/zod";
import { Trans, useLingui } from "@lingui/react/macro";
import { Link, useNavigate } from "@tanstack/react-router";
import { AlertCircle, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";

interface ResetPasswordFormProps {
  token?: string;
  error?: string;
}

interface ResetPasswordValues {
  newPassword: string;
  confirmPassword: string;
}

export function ResetPasswordForm({ token, error }: ResetPasswordFormProps) {
  const { t } = useLingui();
  const navigate = useNavigate();
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(
      z
        .object({
          newPassword: z.string().min(8, t`Password must be at least 8 characters`).max(128),
          confirmPassword: z.string().min(1, t`Confirm your new password`),
        })
        .refine((values) => values.newPassword === values.confirmPassword, {
          message: t`Passwords do not match`,
          path: ["confirmPassword"],
        }),
    ),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  async function onSubmit(values: ResetPasswordValues) {
    if (!token) return;
    const result = await authClient.resetPassword({
      newPassword: values.newPassword,
      token,
    });
    if (result.error) {
      toast.error(result.error.message ?? t`This password reset link is invalid or expired`);
      return;
    }
    toast.success(t`Password reset successfully. Please sign in again.`);
    navigate({ to: "/login" });
  }

  if (!token || error) {
    return (
      <Card variant="border" className="w-full max-w-[420px]">
        <CardHeader className="items-center text-center">
          <Logo className="mb-3 mt-3" />
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="size-6" />
          </div>
          <CardTitle className="text-xl"><Trans>Reset link unavailable</Trans></CardTitle>
          <CardDescription>
            <Trans>This password reset link is invalid or has expired. Request a new one to continue.</Trans>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild className="w-full">
            <Link to="/forgot-password"><Trans>Request a new link</Trans></Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card variant="border" className="w-full max-w-[420px]">
      <CardHeader className="items-center text-center">
        <Logo className="mb-3 mt-3" />
        <CardTitle className="text-xl"><Trans>Choose a new password</Trans></CardTitle>
        <CardDescription>
          <Trans>Use at least 8 characters. Your existing sessions will be signed out.</Trans>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel><Trans>New password</Trans></FormLabel>
                  <FormControl><Input type="password" autoComplete="new-password" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel><Trans>Confirm new password</Trans></FormLabel>
                  <FormControl><Input type="password" autoComplete="new-password" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Loader2 className="size-4 animate-spin" />}
              {form.formState.isSubmitting ? <Trans>Resetting...</Trans> : <Trans>Reset password</Trans>}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
