import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trans, useLingui } from "@lingui/react/macro";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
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

interface RequestPasswordResetFormProps {
  initialEmail?: string;
}

export function RequestPasswordResetForm({ initialEmail = "" }: RequestPasswordResetFormProps) {
  const { t } = useLingui();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm<{ email: string }>({
    resolver: zodResolver(z.object({ email: z.email(t`Enter a valid email address`) })),
    defaultValues: { email: initialEmail },
  });

  async function onSubmit({ email }: { email: string }) {
    const result = await authClient.requestPasswordReset({
      email,
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (result.error) {
      toast.error(result.error.message ?? t`Failed to send password reset email`);
      return;
    }
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <Card variant="border" className="w-full max-w-[420px]">
        <CardHeader className="items-center text-center">
          <Logo className="mb-3 mt-3" />
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-green-50 text-green-700">
            <CheckCircle2 className="size-6" />
          </div>
          <CardTitle className="text-xl"><Trans>Check your email</Trans></CardTitle>
          <CardDescription>
            <Trans>If an account exists for {sentTo}, a secure password reset link is on its way.</Trans>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline" className="w-full">
            <Link to="/login"><Trans>Back to login</Trans></Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card variant="border" className="w-full max-w-[420px]">
      <CardHeader className="items-center text-center">
        <Logo className="mb-3 mt-3" />
        <CardTitle className="text-xl"><Trans>Reset your password</Trans></CardTitle>
        <CardDescription>
          <Trans>Enter your account email and we'll send you a secure reset link.</Trans>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel><Trans>Email address</Trans></FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input type="email" autoComplete="email" className="pl-9" {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Loader2 className="size-4 animate-spin" />}
              {form.formState.isSubmitting ? <Trans>Sending...</Trans> : <Trans>Send reset link</Trans>}
            </Button>
            <Button asChild type="button" variant="ghost" className="w-full">
              <Link to="/login"><Trans>Back to login</Trans></Link>
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
