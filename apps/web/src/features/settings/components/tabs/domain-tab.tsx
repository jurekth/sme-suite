import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, Copy, Loader2, RefreshCw, Trash2, XCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { orpc } from "@/utils/orpc";
import { env } from "@sme-suite/env/web";
import {
  DomainProjectSettingsFormSchema,
  type DomainProjectSettingsFormValues,
} from "@sme-suite/domain/project-settings";

import { SaveButton, TabHeader } from "../shared";
import {
  getCustomDomainStatus,
  getDomainCheck,
  type DnsInstruction,
  type DomainCheckState,
} from "../../lib/project-domain";
import { SETTINGS_TAB_CONFIG } from "../../lib/settings-config";
import { useProjectUpdateMutation } from "../../lib/project-settings-mutations";
import type { SettingsTabProps } from "../../lib/types";

const customDomainSchema = z.object({
  hostname: z.string()
    .min(1, "Domain is required")
    .max(253, "Domain must be 253 characters or fewer"),
});

type CustomDomainFormValues = z.infer<typeof customDomainSchema>;

function copyText(value: string) {
  navigator.clipboard.writeText(value)
    .then(() => toast.success("Copied"))
    .catch(() => toast.error("Could not copy"));
}

function DnsRecordRow({ record }: { record: DnsInstruction }) {
  return (
    <div className="grid gap-3 rounded-xl border border-[#e5e5e5] bg-white p-3 sm:grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)]">
      <Badge variant="outline" className="h-6 justify-center">{record.type}</Badge>
      <div className="min-w-0">
        <div className="mb-1 text-[11px] font-semibold uppercase text-[#999]">Name</div>
        <button
          type="button"
          className="flex max-w-full items-start gap-2 text-left font-mono text-[12px] font-semibold text-[#333]"
          onClick={() => copyText(record.name)}
        >
          <span className="break-all">{record.name}</span>
          <Copy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#999]" />
        </button>
      </div>
      <div className="min-w-0">
        <div className="mb-1 text-[11px] font-semibold uppercase text-[#999]">Value</div>
        <button
          type="button"
          className="flex max-w-full items-start gap-2 text-left font-mono text-[12px] font-semibold text-[#333]"
          onClick={() => copyText(record.value)}
        >
          <span className="break-all">{record.value}</span>
          <Copy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#999]" />
        </button>
      </div>
    </div>
  );
}

function DomainCheckRow({
  label,
  check,
}: {
  label: string;
  check: DomainCheckState["checks"][number] | null;
}) {
  const status = check?.status ?? "missing";
  const Icon = status === "valid" ? CheckCircle2 : status === "error" ? XCircle : AlertCircle;
  const colorClass = status === "valid"
    ? "text-emerald-600"
    : status === "error"
      ? "text-destructive"
      : "text-yellow-600";

  return (
    <div className="flex items-start gap-2 text-sm">
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${colorClass}`} />
      <div>
        <div className="font-semibold text-[#333]">{label}</div>
        <div className="text-[#666]">{check?.message ?? "Waiting for DNS check."}</div>
      </div>
    </div>
  );
}

export function DomainTabForm({ projectId, project, refetchProject }: SettingsTabProps) {
  const publicDomain = env.VITE_PUBLIC_DOMAIN;
  const [latestCheck, setLatestCheck] = useState<DomainCheckState | null>(null);

  const updateProject = useProjectUpdateMutation(refetchProject);

  const customDomainQuery = useQuery(
    orpc.project.getDomain.queryOptions({ input: { projectId } }),
  );

  const customDomain = customDomainQuery.data?.domain ?? null;
  const instructions = customDomainQuery.data?.instructions ?? [];
  const domainStatus = getCustomDomainStatus(customDomain, latestCheck);
  const targetCheck = getDomainCheck(latestCheck, "target");

  const customDomainForm = useForm<CustomDomainFormValues>({
    resolver: zodResolver(customDomainSchema),
    defaultValues: {
      hostname: customDomain?.hostname ?? "",
    },
  });

  const form = useForm<DomainProjectSettingsFormValues>({
    resolver: zodResolver(DomainProjectSettingsFormSchema),
    defaultValues: {
      subdomain: project.subdomain || "",
    },
  });

  useEffect(() => {
    form.reset({ subdomain: project.subdomain || "" });
  }, [project, form]);

  useEffect(() => {
    customDomainForm.reset({ hostname: customDomain?.hostname ?? "" });
    setLatestCheck(null);
  }, [customDomain?.hostname, customDomainForm]);

  function onSubmit(data: DomainProjectSettingsFormValues) {
    updateProject.mutate({
      id: projectId,
      subdomain: data.subdomain || null,
    });
  }

  const upsertDomain = useMutation(
    orpc.project.upsertDomain.mutationOptions({
      onSuccess: () => {
        toast.success("Custom domain saved");
        setLatestCheck(null);
        customDomainQuery.refetch();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const checkDomain = useMutation(
    orpc.project.checkDomain.mutationOptions({
      onSuccess: (data) => {
        setLatestCheck({ checks: data.checks, checkedAt: data.checkedAt });
        customDomainQuery.refetch();
        toast.success(data.domain?.status === "active" ? "Custom domain is active" : "DNS check complete");
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const deleteDomain = useMutation(
    orpc.project.deleteDomain.mutationOptions({
      onSuccess: () => {
        toast.success("Custom domain removed");
        setLatestCheck(null);
        customDomainForm.reset({ hostname: "" });
        customDomainQuery.refetch();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  function onCustomDomainSubmit(data: CustomDomainFormValues) {
    upsertDomain.mutate({
      projectId,
      hostname: data.hostname.trim().toLowerCase(),
    });
  }

  const config = SETTINGS_TAB_CONFIG.domain;

  return (
    <div className="max-w-[628px] space-y-8">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <TabHeader title={config.title} description={config.description} />
          <div className="space-y-[22px]">
            <FormField
              control={form.control}
              name="subdomain"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Platform subdomain</FormLabel>
                  <FormControl>
                    <div className="flex">
                      <Input
                        placeholder="mysite"
                        variant="secondary"
                        className="h-[38px] rounded-r-none border-r-0 border-[#e0e0e0] bg-white px-4 text-[14px] font-semibold text-[#666] shadow-none focus-visible:border-[#cfcfcf] focus-visible:ring-0"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(event) => {
                          const value = event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
                          field.onChange(value);
                        }}
                      />
                      <div className="flex items-center rounded-r-md border border-l-0 bg-muted px-3 text-sm text-muted-foreground">
                        .{publicDomain}
                      </div>
                    </div>
                  </FormControl>
                  <FormDescription>
                    Choose a unique subdomain for your site. Use only lowercase letters, numbers, and hyphens.
                  </FormDescription>
                  <FormMessage />
                  {form.watch("subdomain") && (
                    <div className="rounded-lg bg-muted p-3">
                      <p className="text-sm">
                        Your site will be available at:{" "}
                        <span className="font-medium text-primary">
                          https://{form.watch("subdomain")}.{publicDomain}
                        </span>
                      </p>
                    </div>
                  )}
                </FormItem>
              )}
            />
          </div>
          <SaveButton isPending={updateProject.isPending} />
        </form>
      </Form>

      <Card className="border border-[#e5e5e5]">
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle>Custom www domain</CardTitle>
              <CardDescription className="mt-2">
                Connect one `www` domain such as www.example.com through Cloudflare.
              </CardDescription>
            </div>
            <Badge variant={domainStatus.variant}>{domainStatus.label}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <Form {...customDomainForm}>
            <form onSubmit={customDomainForm.handleSubmit(onCustomDomainSubmit)} className="space-y-4">
              <FormField
                control={customDomainForm.control}
                name="hostname"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>www domain</FormLabel>
                    <FormControl>
                      <Input
                        variant="secondary"
                        placeholder="www.example.com"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(event) => field.onChange(event.target.value.toLowerCase())}
                      />
                    </FormControl>
                    <FormDescription>
                      Only `www` domains are supported. Enable the Cloudflare proxy on the CNAME record.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={upsertDomain.isPending}>
                  {upsertDomain.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {customDomain ? "Replace domain" : "Save domain"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={!customDomain || checkDomain.isPending}
                  onClick={() => checkDomain.mutate({ projectId })}
                >
                  {checkDomain.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  Check DNS
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={!customDomain || deleteDomain.isPending}
                  onClick={() => deleteDomain.mutate({ projectId })}
                >
                  {deleteDomain.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  Remove
                </Button>
              </div>
            </form>
          </Form>

          {customDomainQuery.isLoading && (
            <div className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">Loading domain status...</div>
          )}

          {customDomain && (
            <div className="space-y-4 rounded-2xl bg-[#f7f7f7] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[13px] font-semibold text-[#666]">Current domain</div>
                  <div className="font-mono text-[15px] font-semibold text-[#111]">{customDomain.hostname}</div>
                </div>
                {customDomain.lastCheckedAt && (
                  <div className="text-right text-xs font-semibold text-[#777]">
                    Last checked {new Date(customDomain.lastCheckedAt).toLocaleString()}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {instructions.map((record) => (
                  <DnsRecordRow key={`${record.type}-${record.name}-${record.value}`} record={record} />
                ))}
              </div>

              <div className="space-y-3 rounded-xl border border-[#e5e5e5] bg-white p-3">
                <DomainCheckRow label="CNAME target" check={targetCheck} />
                <DomainCheckRow label="Cloudflare proxy" check={getDomainCheck(latestCheck, "edge")} />
                {latestCheck?.checkedAt && (
                  <div className="text-xs font-semibold text-[#777]">
                    Checked {new Date(latestCheck.checkedAt).toLocaleString()}
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
