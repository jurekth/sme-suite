import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trans, useLingui } from "@lingui/react/macro";
import { useForm } from "react-hook-form";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  buildContactProjectSettingsPatch,
  ContactProjectSettingsFormSchema,
  normalizeProjectContactSettings,
  normalizeProjectSettings,
  type ContactProjectSettingsFormValues,
} from "@sme-suite/domain/project-settings";

import { SaveButton, TabHeader } from "../shared";
import { useProjectUpdateMutation } from "../../lib/project-settings-mutations";
import type { SettingsTabProps } from "../../lib/types";

export function ContactTabForm({ projectId, project, refetchProject }: SettingsTabProps) {
  const { t } = useLingui();
  const updateProject = useProjectUpdateMutation(refetchProject);
  const contactSettings = normalizeProjectSettings(project.settings).contact ?? {};

  const form = useForm<ContactProjectSettingsFormValues>({
    resolver: zodResolver(ContactProjectSettingsFormSchema),
    defaultValues: {
      email: contactSettings.email || "",
      phone: contactSettings.phone || "",
      address: contactSettings.address || "",
    },
  });

  useEffect(() => {
    const contact = normalizeProjectContactSettings(
      normalizeProjectSettings(project.settings).contact,
    );
    form.reset({
      email: contact.email || "",
      phone: contact.phone || "",
      address: contact.address || "",
    });
  }, [project, form]);

  function onSubmit(data: ContactProjectSettingsFormValues) {
    updateProject.mutate({
      id: projectId,
      settings: buildContactProjectSettingsPatch(data),
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-[628px]">
        <TabHeader title={t`Contact`} description={t`How customers can reach you.`} />
        <div className="space-y-[22px]">
          <div className="grid grid-cols-2 gap-[16px]">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel><Trans>Email Address</Trans></FormLabel>
                  <FormControl>
                    <Input variant="secondary" type="email" placeholder="contact@example.com" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel><Trans>Phone Number</Trans></FormLabel>
                  <FormControl>
                    <Input variant="secondary" type="tel" placeholder="+1 (555) 000-0000" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel><Trans>Address</Trans></FormLabel>
                <FormControl>
                  <Textarea
                    placeholder={t`123 Main St...`}
                    {...field}
                    value={field.value ?? ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <SaveButton isPending={updateProject.isPending} />
      </form>
    </Form>
  );
}
