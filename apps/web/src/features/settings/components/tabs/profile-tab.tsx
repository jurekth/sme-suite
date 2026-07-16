import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trans, useLingui } from "@lingui/react/macro";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useI18nLocale } from "@/components/i18n-provider";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { isLocale, locales, localeLabels, type Locale } from "@/lib/i18n";

import { SaveButton, TabHeader } from "../shared";
import { SETTINGS_TAB_CONFIG } from "../../lib/settings-config";

type ProfileFormValues = { name: string };
type ChangePasswordValues = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export function ProfileTabForm() {
  const { t } = useLingui();
  const config = SETTINGS_TAB_CONFIG.profile;
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const user = session?.user;

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(
      z.object({
        name: z.string().min(1, t`Name is required`).max(100),
      })
    ),
    defaultValues: {
      name: user?.name ?? "",
    },
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name ?? "",
      });
    }
  }, [user, profileForm]);

  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  async function onProfileSubmit(data: ProfileFormValues) {
    setIsUpdatingProfile(true);
    try {
      const res = await authClient.updateUser({
        name: data.name,
      });
      if (res.error) {
        toast.error(res.error.message ?? t`Failed to update profile`);
        return;
      }
      toast.success(t`Profile updated`);
    } finally {
      setIsUpdatingProfile(false);
    }
  }

  const passwordForm = useForm<ChangePasswordValues>({
    resolver: zodResolver(
      z
        .object({
          currentPassword: z.string().min(1, t`Enter your current password`),
          newPassword: z.string().min(8, t`Password must be at least 8 characters`),
          confirmPassword: z.string().min(1, t`Confirm your new password`),
        })
        .refine((data) => data.newPassword === data.confirmPassword, {
          message: t`Passwords do not match`,
          path: ["confirmPassword"],
        })
    ),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const [isChangingPassword, setIsChangingPassword] = useState(false);

  async function onPasswordSubmit(data: ChangePasswordValues) {
    setIsChangingPassword(true);
    try {
      const res = await authClient.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      if (res.error) {
        toast.error(res.error.message ?? t`Failed to change password`);
        return;
      }
      toast.success(t`Password changed`);
      passwordForm.reset();
    } finally {
      setIsChangingPassword(false);
    }
  }

  if (isSessionPending) {
    return (
      <div className="max-w-[628px]">
        <TabHeader title={config.title} description={config.description} />
        <div className="flex items-center gap-2 text-[14px] font-medium text-[#666]">
          <Loader2 className="h-4 w-4 animate-spin" /> <Trans>Loading...</Trans>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[628px]">
        <TabHeader title={config.title} description={config.description} />
        <p className="text-[14px] font-medium text-[#666]">
          <Trans>Sign in to manage your profile.</Trans>
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-[628px] space-y-12">
      <div>
        <TabHeader title={config.title} description={config.description} />
        <Form {...profileForm}>
          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-[22px]">
            <FormField
              control={profileForm.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    <Trans>Name</Trans>
                  </FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormItem>
              <FormLabel>
                <Trans>Email</Trans>
              </FormLabel>
              <Input value={user.email ?? ""} disabled />
            </FormItem>
            <SaveButton isPending={isUpdatingProfile} />
          </form>
        </Form>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            <Trans>Change Password</Trans>
          </CardTitle>
          <CardDescription>
            <Trans>Use a strong password that you don't reuse elsewhere.</Trans>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...passwordForm}>
            <form
              onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
              className="space-y-[22px]"
            >
              <FormField
                control={passwordForm.control}
                name="currentPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <Trans>Current Password</Trans>
                    </FormLabel>
                    <FormControl>
                      <Input type="password" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={passwordForm.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <Trans>New Password</Trans>
                    </FormLabel>
                    <FormControl>
                      <Input type="password" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={passwordForm.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      <Trans>Confirm New Password</Trans>
                    </FormLabel>
                    <FormControl>
                      <Input type="password" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={isChangingPassword}
                  className="h-9 rounded-full px-5"
                >
                  {isChangingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isChangingPassword ? t`Changing...` : t`Change password`}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <LanguageCard />
    </div>
  );
}

function LanguageCard() {
  const { t } = useLingui();
  const { locale, setLocale } = useI18nLocale();
  const [pendingLocale, setPendingLocale] = useState<Locale>(locale);

  useEffect(() => {
    setPendingLocale(locale);
  }, [locale]);

  function onValueChange(value: string) {
    if (isLocale(value)) {
      setPendingLocale(value);
    }
  }

  function onSave() {
    if (pendingLocale === locale) return;
    setLocale(pendingLocale);
    toast.success(t`Language preference updated`);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <Trans>Language</Trans>
        </CardTitle>
        <CardDescription>
          <Trans>Choose the language for the interface. This is stored on this device only.</Trans>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-[22px]">
        <Select value={pendingLocale} onValueChange={onValueChange}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {locales.map((value) => (
              <SelectItem key={value} value={value}>
                {localeLabels[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex justify-end">
          <Button
            type="button"
            onClick={onSave}
            disabled={pendingLocale === locale}
            className="h-9 rounded-full px-5"
          >
            <Trans>Save changes</Trans>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
