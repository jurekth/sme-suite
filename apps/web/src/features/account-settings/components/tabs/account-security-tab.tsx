import { Trans, useLingui } from "@lingui/react/macro";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Laptop, Loader2, LogOut, Mail, ShieldCheck, Smartphone } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { TabHeader } from "@/features/settings/components/shared";
import { authClient } from "@/lib/auth-client";

const sessionsQueryKey = ["auth", "sessions"] as const;

function describeDevice(userAgent?: string | null) {
  if (!userAgent) return { browser: null, platform: null, mobile: false };
  const mobile = /Android|iPhone|iPad|Mobile/i.test(userAgent);
  const browser = /Edg\//i.test(userAgent)
    ? "Edge"
    : /Firefox\//i.test(userAgent)
      ? "Firefox"
      : /Chrome\//i.test(userAgent)
        ? "Chrome"
        : /Safari\//i.test(userAgent)
          ? "Safari"
          : null;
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
            : null;

  return { browser, platform, mobile };
}

function formatSessionDate(value: Date | string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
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
    <div className="max-w-[628px]">
      <TabHeader
        title={t`Security`}
        description={t`Protect your account and review where you are signed in.`}
      />

      <section className="border-b border-neutral-200 pb-10">
        <div>
          <h2 className="text-base font-semibold"><Trans>Reset password</Trans></h2>
          <p className="mt-1 text-sm text-muted-foreground">
            <Trans>For your security, password changes are confirmed through your account email.</Trans>
          </p>
        </div>
        <div className="mt-5 space-y-4">
          <div className="flex items-center gap-3 py-1">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-layer-2">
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
        </div>
      </section>

      <section className="pt-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold"><Trans>Active sessions</Trans></h2>
            <p className="mt-1 text-sm text-muted-foreground">
              <Trans>Devices and browsers currently signed in to your account.</Trans>
            </p>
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
        <div className="mt-5">
          {sessions.isPending && (
            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> <Trans>Loading sessions...</Trans>
            </div>
          )}
          {sessions.isError && (
            <p className="py-4 text-sm text-destructive">
              <Trans>We couldn't load your active sessions.</Trans>
            </p>
          )}
          {sessions.data?.map((item) => {
            const device = describeDevice(item.userAgent);
            const browser = device.browser ?? t`Browser`;
            const platform = device.platform ?? t`Unknown platform`;
            const deviceLabel = item.userAgent
              ? t`${browser} on ${platform}`
              : t`Unknown device`;
            const lastActiveAt = formatSessionDate(item.updatedAt);
            const isCurrent = item.id === currentSessionId;
            const DeviceIcon = device.mobile ? Smartphone : Laptop;
            return (
              <div key={item.id} className="flex items-center gap-3 border-b border-neutral-200 py-4 last:border-b-0">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-layer-2">
                  <DeviceIcon className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold">{deviceLabel}</p>
                    {isCurrent && (
                      <Badge variant="secondary"><ShieldCheck className="size-3" /><Trans>Current</Trans></Badge>
                    )}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {item.ipAddress || t`IP unavailable`} · {lastActiveAt
                      ? t`Last active ${lastActiveAt}`
                      : t`Last active unknown`}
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
        </div>
      </section>
    </div>
  );
}
