import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trans, useLingui } from "@lingui/react/macro";
import { ImageOff, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { SaveButton, TabHeader } from "@/features/settings/components/shared";
import { authClient } from "@/lib/auth-client";

interface ProfileFormValues {
  name: string;
  email: string;
  image: string;
}

function isValidImageUrl(value: string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function AccountProfileTab() {
  const { t } = useLingui();
  const { data: session, isPending, refetch } = authClient.useSession();
  const user = session?.user;
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingVerification, setIsSendingVerification] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(
      z.object({
        name: z.string().trim().min(1, t`Name is required`).max(100),
        email: z.email(t`Enter a valid email address`),
        image: z.string().trim().refine(isValidImageUrl, t`Enter a valid image URL`),
      }),
    ),
    defaultValues: { name: "", email: "", image: "" },
  });

  useEffect(() => {
    if (!user) return;
    form.reset({
      name: user.name,
      email: user.email,
      image: user.image ?? "",
    });
  }, [form, user]);

  const image = form.watch("image");
  const name = form.watch("name");

  async function onSubmit(values: ProfileFormValues) {
    if (!user) return;
    setIsSaving(true);
    try {
      const profileResult = await authClient.updateUser({
        name: values.name.trim(),
        image: values.image.trim() || null,
      });
      if (profileResult.error) {
        toast.error(profileResult.error.message ?? t`Failed to update profile`);
        return;
      }

      if (values.email !== user.email) {
        const emailResult = await authClient.changeEmail({
          newEmail: values.email,
          callbackURL: window.location.pathname,
        });
        if (emailResult.error) {
          toast.error(emailResult.error.message ?? t`Failed to request email change`);
          return;
        }
        toast.success(t`Check your new email address to confirm the change`);
      } else {
        toast.success(t`Profile updated`);
      }

      await refetch();
    } finally {
      setIsSaving(false);
    }
  }

  async function sendVerificationEmail() {
    if (!user) return;
    setIsSendingVerification(true);
    try {
      const result = await authClient.sendVerificationEmail({
        email: user.email,
        callbackURL: window.location.pathname,
      });
      if (result.error) {
        toast.error(result.error.message ?? t`Failed to send verification email`);
        return;
      }
      toast.success(t`Verification email sent`);
    } finally {
      setIsSendingVerification(false);
    }
  }

  if (isPending) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-[628px]">
      <TabHeader
        title={t`Profile`}
        description={t`Manage the personal details used across your Klero account.`}
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-[22px]">
          <div className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-4">
            <Avatar className="size-16">
              <AvatarImage src={isValidImageUrl(image) ? image : ""} alt={name || user.name} />
              <AvatarFallback className="text-lg font-semibold">
                {(name || user.name).trim().slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{name || user.name}</p>
              <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            </div>
            {image && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => form.setValue("image", "", { shouldDirty: true })}
              >
                <ImageOff className="size-4" />
                <Trans>Remove photo</Trans>
              </Button>
            )}
          </div>

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel><Trans>Full name</Trans></FormLabel>
                <FormControl><Input autoComplete="name" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="image"
            render={({ field }) => (
              <FormItem>
                <FormLabel><Trans>Profile image URL</Trans></FormLabel>
                <FormControl>
                  <Input type="url" inputMode="url" placeholder="https://example.com/photo.jpg" {...field} />
                </FormControl>
                <FormDescription>
                  <Trans>Use a public image URL. Leave this empty to show your initials.</Trans>
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center gap-2">
                  <FormLabel><Trans>Email address</Trans></FormLabel>
                  <Badge variant={user.emailVerified ? "secondary" : "outline"}>
                    {user.emailVerified ? <Trans>Verified</Trans> : <Trans>Unverified</Trans>}
                  </Badge>
                </div>
                <FormControl><Input type="email" autoComplete="email" {...field} /></FormControl>
                <FormDescription>
                  <Trans>Changing your email requires confirmation from the new address.</Trans>
                </FormDescription>
                {!user.emailVerified && field.value === user.email && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isSendingVerification}
                    onClick={() => void sendVerificationEmail()}
                  >
                    {isSendingVerification && <Loader2 className="size-4 animate-spin" />}
                    {isSendingVerification ? <Trans>Sending...</Trans> : <Trans>Resend verification email</Trans>}
                  </Button>
                )}
                <FormMessage />
              </FormItem>
            )}
          />

          <SaveButton isPending={isSaving} />
        </form>
      </Form>
    </div>
  );
}
