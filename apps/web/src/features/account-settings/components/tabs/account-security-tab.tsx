import { Trans, useLingui } from "@lingui/react/macro";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Laptop, Loader2, LogOut, Mail, ShieldCheck, Smartphone } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { TabHeader } from "@/features/settings/components/shared";
import { authClient } from "@/lib/auth-client";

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

  const requestPasswordReset = useMutation({
    mutationFn: async () => {
      const email = currentSession?.user.email;
      if (!email) throw new Error(t`Your account email is unavailable`);
      const result = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (result.error) throw new Error(result.error.message);
    },
    onSuccess: () => toast.success(t`Password reset email sent`),
    onError: (error) => toast.error(error.message),
  });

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
          <CardTitle><Trans>Reset password</Trans></CardTitle>
          <CardDescription>
            <Trans>For your security, password changes are confirmed through your account email.</Trans>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-layer-1 p-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white">
              <Mail className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-muted-foreground"><Trans>Reset link will be sent to</Trans></p>
              <p className="truncate text-sm font-semibold">{currentSession?.user.email}</p>
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              type="button"
              disabled={!currentSession?.user.email || requestPasswordReset.isPending}
              onClick={() => requestPasswordReset.mutate()}
              className="h-9 rounded-full px-5"
            >
              {requestPasswordReset.isPending && <Loader2 className="size-4 animate-spin" />}
              {requestPasswordReset.isPending
                ? <Trans>Sending...</Trans>
                : <Trans>Send password reset email</Trans>}
            </Button>
          </div>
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
