import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trans, useLingui } from "@lingui/react/macro";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Laptop, Loader2, LogOut, ShieldCheck, Smartphone } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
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
import { TabHeader } from "@/features/settings/components/shared";
import { authClient } from "@/lib/auth-client";

interface ChangePasswordValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
const sessionsQueryKey = ["auth", "sessions"] as const;

function describeDevice(userAgent?: string | null) {
  if (!userAgent) return { label: "Unknown device", mobile: false };
  const mobile = /Android|iPhone|iPad|Mobile/i.test(userAgent);
  const browser = /Edg\//i.test(userAgent)
    ? "Edge"
    : /Firefox\//i.test(userAgent)
      ? "Firefox"
      : /Chrome\//i.test(userAgent)
        ? "Chrome"
        : /Safari\//i.test(userAgent)
          ? "Safari"
          : "Browser";
  const platform = /Windows/i.test(userAgent)
    ? "Windows"
    : /Mac OS|Macintosh/i.test(userAgent)
      ? "macOS"
      : /Android/i.test(userAgent)
        ? "Android"
        : /iPhone|iPad/i.test(userAgent)
          ? "iOS"
          : /Linux/i.test(userAgent)
            ? "Linux"
            : "Unknown platform";

  return { label: `${browser} on ${platform}`, mobile };
}

function formatSessionDate(value: Date | string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function AccountSecurityTab() {
  const { t } = useLingui();
  const queryClient = useQueryClient();
  const { data: currentSession } = authClient.useSession();
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const sessions = useQuery({
    queryKey: sessionsQueryKey,
    queryFn: async () => {
      const result = await authClient.listSessions();
      if (result.error) throw new Error(result.error.message);
      return result.data ?? [];
    },
  });

  const revokeSession = useMutation({
    mutationFn: async (token: string) => {
      const result = await authClient.revokeSession({ token });
      if (result.error) throw new Error(result.error.message);
    },
    onSuccess: () => {
      toast.success(t`Session signed out`);
      queryClient.invalidateQueries({ queryKey: sessionsQueryKey });
    },
    onError: (error) => toast.error(error.message),
  });

  const revokeOtherSessions = useMutation({
    mutationFn: async () => {
      const result = await authClient.revokeOtherSessions();
      if (result.error) throw new Error(result.error.message);
    },
    onSuccess: () => {
      toast.success(t`All other sessions signed out`);
      queryClient.invalidateQueries({ queryKey: sessionsQueryKey });
    },
    onError: (error) => toast.error(error.message),
  });

  const passwordForm = useForm<ChangePasswordValues>({
    resolver: zodResolver(
      z
        .object({
          currentPassword: z.string().min(1, t`Enter your current password`),
          newPassword: z.string().min(8, t`Password must be at least 8 characters`).max(128),
          confirmPassword: z.string().min(1, t`Confirm your new password`),
        })
        .refine((values) => values.newPassword === values.confirmPassword, {
          message: t`Passwords do not match`,
          path: ["confirmPassword"],
        }),
    ),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  async function onPasswordSubmit(values: ChangePasswordValues) {
    setIsChangingPassword(true);
    try {
      const result = await authClient.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        revokeOtherSessions: true,
      });
      if (result.error) {
        toast.error(result.error.message ?? t`Failed to change password`);
        return;
      }
      toast.success(t`Password changed and other sessions signed out`);
      passwordForm.reset();
      queryClient.invalidateQueries({ queryKey: sessionsQueryKey });
    } finally {
      setIsChangingPassword(false);
    }
  }

  const currentSessionId = currentSession?.session.id;
  const otherSessionCount = sessions.data?.filter((item) => item.id !== currentSessionId).length ?? 0;

  return (
    <div className="max-w-[628px] space-y-8">
      <TabHeader
        title={t`Security`}
        description={t`Protect your account and review where you are signed in.`}
      />

      <Card>
        <CardHeader>
          <CardTitle><Trans>Change password</Trans></CardTitle>
          <CardDescription>
            <Trans>Use at least 8 characters. Changing your password signs out your other sessions.</Trans>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...passwordForm}>
            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-[22px]">
              <FormField
                control={passwordForm.control}
                name="currentPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel><Trans>Current password</Trans></FormLabel>
                    <FormControl><Input type="password" autoComplete="current-password" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid gap-[22px] md:grid-cols-2">
                <FormField
                  control={passwordForm.control}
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
                  control={passwordForm.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel><Trans>Confirm new password</Trans></FormLabel>
                      <FormControl><Input type="password" autoComplete="new-password" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit" disabled={isChangingPassword} className="h-9 rounded-full px-5">
                  {isChangingPassword && <Loader2 className="size-4 animate-spin" />}
                  {isChangingPassword ? <Trans>Changing...</Trans> : <Trans>Change password</Trans>}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle><Trans>Active sessions</Trans></CardTitle>
              <CardDescription className="mt-2">
                <Trans>Devices and browsers currently signed in to your account.</Trans>
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!otherSessionCount || revokeOtherSessions.isPending}
              onClick={() => revokeOtherSessions.mutate()}
            >
              <LogOut className="size-4" />
              <Trans>Sign out others</Trans>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {sessions.isPending && (
            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> <Trans>Loading sessions...</Trans>
            </div>
          )}
          {sessions.isError && (
            <div className="rounded-xl bg-destructive/5 p-4 text-sm text-destructive">
              <Trans>We couldn't load your active sessions.</Trans>
            </div>
          )}
          {sessions.data?.map((item) => {
            const device = describeDevice(item.userAgent);
            const isCurrent = item.id === currentSessionId;
            const DeviceIcon = device.mobile ? Smartphone : Laptop;
            return (
              <div key={item.id} className="flex items-center gap-3 rounded-xl border border-neutral-200 p-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-layer-2">
                  <DeviceIcon className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold">{device.label}</p>
                    {isCurrent && (
                      <Badge variant="secondary"><ShieldCheck className="size-3" /><Trans>Current</Trans></Badge>
                    )}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {item.ipAddress || t`IP unavailable`} · {t`Last active ${formatSessionDate(item.updatedAt)}`}
                  </p>
                </div>
                {!isCurrent && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={revokeSession.isPending}
                    onClick={() => revokeSession.mutate(item.token)}
                  >
                    <Trans>Sign out</Trans>
                  </Button>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
