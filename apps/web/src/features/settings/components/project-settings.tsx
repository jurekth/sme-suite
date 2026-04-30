import { useState, useEffect } from "react"
import { useMutation, useQuery } from "@tanstack/react-query"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useParams, useNavigate } from "@tanstack/react-router"
import { toast } from "sonner"
import { z } from "zod"
import Loader from "@/components/loader"
import {
  Globe,
  LayoutDashboard,
  CreditCard,
  Rocket,
  Phone,
  LogOut,
  Loader2,
  ExternalLink,
  Trash2,
  CheckCircle2,
  Copy,
  RefreshCw,
  AlertCircle,
  XCircle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { orpc, queryClient } from "@/utils/orpc"
import { env } from "@sme-suite/env/web"
import { BillingScreen } from "@/features/billing/components/billing-screen"
import { SETTINGS_CONFIG } from "@sme-suite/db/schema/settings"
import { useProject } from "@/hooks/use-project"
import { useSettingsStore } from "@/features/settings/lib/store"
import { SidebarDialog } from "@/components/sidebar-dialog"
import type { SidebarDialogItem } from "@/components/sidebar-dialog"

// ---------------------------------------------------------------------------
// Per-tab schemas — each tab validates only its own fields
// ---------------------------------------------------------------------------

const generalSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  description: z.string().optional(),
})

const domainSchema = z.object({
  subdomain: z.string()
    .min(3, "Subdomain must be at least 3 characters")
    .max(63, "Subdomain must be at most 63 characters")
    .regex(
      /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/,
      "Subdomain can only contain lowercase letters, numbers, and hyphens",
    )
    .optional()
    .or(z.literal("")),
})

const customDomainSchema = z.object({
  hostname: z.string()
    .min(1, "Domain is required")
    .max(253, "Domain must be 253 characters or fewer"),
})

const contactSchema = z.object({
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
})

type GeneralFormValues = z.infer<typeof generalSchema>
type DomainFormValues = z.infer<typeof domainSchema>
type CustomDomainFormValues = z.infer<typeof customDomainSchema>
type ContactFormValues = z.infer<typeof contactSchema>

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

type SettingsTab = keyof typeof SETTINGS_CONFIG

function getSettingsJson(settings: unknown): Record<string, unknown> {
  if (settings && typeof settings === "object" && !Array.isArray(settings)) {
    return settings as Record<string, unknown>
  }
  return {}
}

interface TabFormProps {
  projectId: string
  project: {
    name: string
    subdomain?: string | null
    settings?: unknown | null
    isPublished: boolean
    publishedAt?: Date | null
  }
  refetchProject: () => void
}

type DomainStatus = "pending_dns" | "active" | "error" | "disabled"
type DomainCheckStatus = "valid" | "missing" | "error"
type DomainCheckKind = "txt" | "target"

interface DomainCheckState {
  checks: Array<{
    kind: DomainCheckKind
    status: DomainCheckStatus
    message: string
    expected: string[]
    actual: string[]
  }>
  checkedAt: Date | string
}

interface DnsInstruction {
  type: "TXT" | "A"
  name: string
  value: string
  purpose: string
  required: boolean
}

const inputClassName =
  "h-[38px] rounded-[19px] border-[#e0e0e0] bg-white px-4 text-[14px] font-semibold text-[#666] shadow-none focus-visible:border-[#cfcfcf] focus-visible:ring-0"
const labelClassName = "text-[14px] font-semibold leading-none text-[#666]"
const textareaClassName =
  "min-h-[58px] resize-none rounded-2xl border-[#e0e0e0] bg-white px-4 py-2 text-[14px] font-semibold leading-[22px] text-[#666] shadow-none focus-visible:border-[#cfcfcf] focus-visible:ring-0"

function SaveButton({ isPending }: { isPending: boolean }) {
  return (
    <div className="mt-8 flex justify-end">
      <Button type="submit" disabled={isPending} className="h-9 rounded-full px-5">
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {isPending ? "Saving..." : "Save changes"}
      </Button>
    </div>
  )
}

function TabHeader({ title, description }: { title: string; description: string }) {
  return (
    <>
      <h1 className="mb-[28px] text-[26px] font-bold leading-none text-[#111]">{title}</h1>
      <p className="mb-[28px] text-[15px] font-semibold leading-5 text-[#666]">{description}</p>
    </>
  )
}

function copyText(value: string) {
  navigator.clipboard.writeText(value)
    .then(() => toast.success("Copied"))
    .catch(() => toast.error("Could not copy"))
}

function getCheck(checks: DomainCheckState | null, kind: DomainCheckKind) {
  return checks?.checks.find((check) => check.kind === kind) ?? null
}

function getCustomDomainStatus(domain: { status: DomainStatus } | null | undefined, checks: DomainCheckState | null) {
  if (!domain) {
    return { label: "Not connected", variant: "secondary" as const }
  }

  if (domain.status === "active") {
    return { label: "Active", variant: "default" as const }
  }

  if (domain.status === "error" || domain.status === "disabled") {
    return { label: domain.status === "disabled" ? "Disabled" : "Error", variant: "destructive" as const }
  }

  const txtCheck = getCheck(checks, "txt")
  const targetCheck = getCheck(checks, "target")

  if (txtCheck && txtCheck.status !== "valid") {
    return { label: "Waiting for TXT", variant: "secondary" as const }
  }

  if (targetCheck && targetCheck.status !== "valid") {
    return { label: "Waiting for DNS target", variant: "secondary" as const }
  }

  return { label: "Waiting for DNS", variant: "secondary" as const }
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
  )
}

function DomainCheckRow({
  label,
  check,
}: {
  label: string
  check: DomainCheckState["checks"][number] | null
}) {
  const status = check?.status ?? "missing"
  const Icon = status === "valid" ? CheckCircle2 : status === "error" ? XCircle : AlertCircle
  const colorClass = status === "valid"
    ? "text-emerald-600"
    : status === "error"
      ? "text-destructive"
      : "text-yellow-600"

  return (
    <div className="flex items-start gap-2 text-sm">
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${colorClass}`} />
      <div>
        <div className="font-semibold text-[#333]">{label}</div>
        <div className="text-[#666]">{check?.message ?? "Waiting for DNS check."}</div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// General Tab
// ---------------------------------------------------------------------------

function GeneralTabForm({ projectId, project, refetchProject }: TabFormProps) {
  const navigate = useNavigate()
  const closeSettings = useSettingsStore((state) => state.closeSettings)
  const [deleteConfirmName, setDeleteConfirmName] = useState("")

  const deleteProjectMutation = useMutation(
    orpc.project.delete.mutationOptions({
      onSuccess: () => {
        toast.success("Project deleted successfully")
        closeSettings()
        navigate({ to: "/" })
        queryClient.invalidateQueries({ queryKey: ["project"] })
      },
      onError: (error) => toast.error(error.message),
    }),
  )

  const updateProject = useMutation(
    orpc.project.update.mutationOptions({
      onSuccess: () => {
        toast.success("Settings updated successfully")
        refetchProject()
      },
      onError: (error) => toast.error(error.message),
    }),
  )

  const form = useForm<GeneralFormValues>({
    resolver: zodResolver(generalSchema),
    defaultValues: {
      name: project.name,
      description: (getSettingsJson(project.settings).description as string) || "",
    },
  })

  useEffect(() => {
    const settings = getSettingsJson(project.settings)
    form.reset({
      name: project.name,
      description: (settings.description as string) || "",
    })
  }, [project, form])

  function onSubmit(data: GeneralFormValues) {
    updateProject.mutate({
      id: projectId,
      name: data.name,
      settings: { description: data.description },
    })
  }

  const config = SETTINGS_CONFIG.general

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-[628px]">
        <TabHeader title={config.title} description={config.description} />
        <div className="space-y-[22px]">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="space-y-[8px]">
                <FormLabel className={labelClassName}>Project Name</FormLabel>
                <FormControl>
                  <Input className={inputClassName} {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="space-y-[8px]">
                <FormLabel className={labelClassName}>Description</FormLabel>
                <FormControl>
                  <Textarea className={textareaClassName} {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <SaveButton isPending={updateProject.isPending} />
      </form>

      <div className="mt-12 max-w-[628px]">
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive">Delete Project</CardTitle>
            <CardDescription>
              This will permanently delete your project and all its pages, media, and data. This action cannot be undone.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Type <span className="font-semibold text-foreground">"{project.name}"</span> to confirm.
            </p>
            <Input
              className="mt-2"
              placeholder={project.name}
              value={deleteConfirmName}
              onChange={(e) => setDeleteConfirmName(e.target.value)}
            />
          </CardContent>
          <CardFooter>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={deleteConfirmName !== project.name}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Project
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete <span className="font-semibold">{project.name}</span> and all associated data. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    disabled={deleteProjectMutation.isPending}
                    onClick={(e) => {
                      e.preventDefault()
                      deleteProjectMutation.mutate({ id: projectId })
                    }}
                  >
                    {deleteProjectMutation.isPending ? "Deleting..." : "Delete Project"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardFooter>
        </Card>
      </div>
    </Form>
  )
}

// ---------------------------------------------------------------------------
// Domain Tab
// ---------------------------------------------------------------------------

function DomainTabForm({ projectId, project, refetchProject }: TabFormProps) {
  const publicDomain = env.VITE_PUBLIC_DOMAIN
  const [latestCheck, setLatestCheck] = useState<DomainCheckState | null>(null)

  const updateProject = useMutation(
    orpc.project.update.mutationOptions({
      onSuccess: () => {
        toast.success("Settings updated successfully")
        refetchProject()
      },
      onError: (error) => toast.error(error.message),
    }),
  )

  const customDomainQuery = useQuery(
    orpc.project.getDomain.queryOptions({ input: { projectId } }),
  )

  const customDomain = customDomainQuery.data?.domain ?? null
  const instructions = customDomainQuery.data?.instructions ?? []
  const domainStatus = getCustomDomainStatus(customDomain, latestCheck)
  const txtCheck = getCheck(latestCheck, "txt")
  const targetCheck = getCheck(latestCheck, "target")

  const customDomainForm = useForm<CustomDomainFormValues>({
    resolver: zodResolver(customDomainSchema),
    defaultValues: {
      hostname: customDomain?.hostname ?? "",
    },
  })

  const form = useForm<DomainFormValues>({
    resolver: zodResolver(domainSchema),
    defaultValues: {
      subdomain: project.subdomain || "",
    },
  })

  useEffect(() => {
    form.reset({ subdomain: project.subdomain || "" })
  }, [project, form])

  useEffect(() => {
    customDomainForm.reset({ hostname: customDomain?.hostname ?? "" })
    setLatestCheck(null)
  }, [customDomain?.hostname, customDomainForm])

  function onSubmit(data: DomainFormValues) {
    updateProject.mutate({
      id: projectId,
      subdomain: data.subdomain || null,
    })
  }

  const upsertDomain = useMutation(
    orpc.project.upsertDomain.mutationOptions({
      onSuccess: () => {
        toast.success("Custom domain saved")
        setLatestCheck(null)
        customDomainQuery.refetch()
      },
      onError: (error) => toast.error(error.message),
    }),
  )

  const checkDomain = useMutation(
    orpc.project.checkDomain.mutationOptions({
      onSuccess: (data) => {
        setLatestCheck({ checks: data.checks, checkedAt: data.checkedAt })
        customDomainQuery.refetch()
        toast.success(data.domain?.status === "active" ? "Custom domain is active" : "DNS check complete")
      },
      onError: (error) => toast.error(error.message),
    }),
  )

  const deleteDomain = useMutation(
    orpc.project.deleteDomain.mutationOptions({
      onSuccess: () => {
        toast.success("Custom domain removed")
        setLatestCheck(null)
        customDomainForm.reset({ hostname: "" })
        customDomainQuery.refetch()
      },
      onError: (error) => toast.error(error.message),
    }),
  )

  function onCustomDomainSubmit(data: CustomDomainFormValues) {
    upsertDomain.mutate({
      projectId,
      hostname: data.hostname.trim().toLowerCase(),
    })
  }

  const config = SETTINGS_CONFIG.domain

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
                <FormItem className="space-y-[8px]">
                  <FormLabel className={labelClassName}>Platform subdomain</FormLabel>
                  <FormControl>
                    <div className="flex">
                      <Input
                        placeholder="mysite"
                        className="h-[38px] rounded-r-none border-r-0 border-[#e0e0e0] bg-white px-4 text-[14px] font-semibold text-[#666] shadow-none focus-visible:border-[#cfcfcf] focus-visible:ring-0"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => {
                          const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")
                          field.onChange(value)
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
              <CardTitle>Custom root domain</CardTitle>
              <CardDescription className="mt-2">
                Connect one apex domain such as example.com.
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
                  <FormItem className="space-y-[8px]">
                    <FormLabel className={labelClassName}>Root domain</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="example.com"
                        className={inputClassName}
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(e.target.value.toLowerCase())}
                      />
                    </FormControl>
                    <FormDescription>
                      Only root domains are supported for custom domains. Leave www and other subdomains unconfigured.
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
                <DomainCheckRow label="Ownership TXT" check={txtCheck} />
                <DomainCheckRow label="A record target" check={targetCheck} />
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
  )
}

// ---------------------------------------------------------------------------
// Contact Tab
// ---------------------------------------------------------------------------

function ContactTabForm({ projectId, project, refetchProject }: TabFormProps) {
  const updateProject = useMutation(
    orpc.project.update.mutationOptions({
      onSuccess: () => {
        toast.success("Settings updated successfully")
        refetchProject()
      },
      onError: (error) => toast.error(error.message),
    }),
  )

  const contactSettings = () => {
    const c = getSettingsJson(project.settings).contact as Record<string, string> | undefined
    return c || {}
  }

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      email: contactSettings().email || "",
      phone: contactSettings().phone || "",
      address: contactSettings().address || "",
    },
  })

  useEffect(() => {
    const c = contactSettings()
    form.reset({
      email: c.email || "",
      phone: c.phone || "",
      address: c.address || "",
    })
  }, [project, form])

  function onSubmit(data: ContactFormValues) {
    updateProject.mutate({
      id: projectId,
      settings: {
        contact: {
          email: data.email,
          phone: data.phone,
          address: data.address,
        },
      },
    })
  }

  const config = SETTINGS_CONFIG.contact

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-[628px]">
        <TabHeader title={config.title} description={config.description} />
        <div className="space-y-[22px]">
          <div className="grid grid-cols-2 gap-[16px]">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="space-y-[8px]">
                  <FormLabel className={labelClassName}>Email Address</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="contact@example.com" className={inputClassName} {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem className="space-y-[8px]">
                  <FormLabel className={labelClassName}>Phone Number</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="+1 (555) 000-0000" className={inputClassName} {...field} value={field.value ?? ""} />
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
              <FormItem className="space-y-[8px]">
                <FormLabel className={labelClassName}>Address</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="123 Main St..."
                    className="min-h-[86px] resize-none rounded-[18px] border-[#e0e0e0] bg-white px-4 py-2 text-[14px] font-semibold leading-[22px] text-[#666] shadow-none focus-visible:border-[#cfcfcf] focus-visible:ring-0"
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
  )
}

// ---------------------------------------------------------------------------
// Publishing Tab
// ---------------------------------------------------------------------------

function PublishingTab({ projectId, project, refetchProject }: TabFormProps) {
  const publicDomain = env.VITE_PUBLIC_DOMAIN
  const isPublished = project.isPublished
  const { data: customDomainData } = useQuery(
    orpc.project.getDomain.queryOptions({ input: { projectId } }),
  )
  const activeCustomDomain = customDomainData?.domain?.status === "active"
    ? customDomainData.domain.hostname
    : null
  const siteUrl = activeCustomDomain
    ? `https://${activeCustomDomain}`
    : project.subdomain
      ? `https://${project.subdomain}.${publicDomain}`
      : null

  const publishProject = useMutation(
    orpc.project.publish.mutationOptions({
      onSuccess: (data) => {
        toast.success(data.isPublished ? "Site published successfully!" : "Site unpublished")
        refetchProject()
        queryClient.invalidateQueries({ queryKey: ["project"] })
      },
      onError: (error) => toast.error(error.message),
    }),
  )

  function handlePublish() {
    publishProject.mutate({ id: projectId, publish: true })
  }

  function handleUnpublish() {
    publishProject.mutate({ id: projectId, publish: false })
  }

  return (
    <div className="max-w-[628px]">
      <h1 className="mb-[28px] text-[26px] font-bold leading-none text-[#111]">Publishing</h1>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Site Status
            <Badge variant={isPublished ? "default" : "secondary"}>
              {isPublished ? "Published" : "Private"}
            </Badge>
          </CardTitle>
          <CardDescription>
            {isPublished
              ? "Your site is live and accessible to the public."
              : "Your site is private. Only you can see it."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isPublished && siteUrl && (
            <div className="flex items-center gap-2 rounded-lg bg-muted p-3">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <a
                href={siteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-primary hover:underline"
              >
                {siteUrl}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
          {!siteUrl && (
            <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-3">
              <p className="text-sm text-yellow-600 dark:text-yellow-500">
                Set up a platform subdomain or active custom domain before publishing your site.
              </p>
            </div>
          )}
          {project.publishedAt && isPublished && (
            <p className="text-sm text-muted-foreground">
              Published on{" "}
              {new Date(project.publishedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          )}
        </CardContent>
        <CardFooter className="flex gap-2">
          {isPublished ? (
            <Button type="button" variant="destructive" onClick={handleUnpublish} disabled={publishProject.isPending}>
              {publishProject.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Unpublish Site
            </Button>
          ) : (
            <Button type="button" onClick={handlePublish} disabled={publishProject.isPending || !siteUrl}>
              {publishProject.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Publish Site
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main Settings Shell
// ---------------------------------------------------------------------------

export function ProjectSettings() {
  const params = useParams({ strict: false })
  const projectId = useSettingsStore((state) => state.projectId) ?? params.projectId
  const isOpen = useSettingsStore((state) => state.isOpen)
  const closeSettings = useSettingsStore((state) => state.closeSettings)
  const [activeTab, setActiveTab] = useState<SettingsTab>("general")

  const { data: project, refetch: refetchProject, isLoading: isProjectLoading } = useProject(projectId)

  if (!projectId) return null

  const tabProps: TabFormProps | null = project
    ? { projectId, project, refetchProject }
    : null

  const items: SidebarDialogItem[] = [
    {
      id: "general",
      label: "General",
      icon: LayoutDashboard,
      content: tabProps ? <GeneralTabForm {...tabProps} /> : null,
    },
    {
      id: "domain",
      label: "Domain",
      icon: Globe,
      content: tabProps ? <DomainTabForm {...tabProps} /> : null,
    },
    {
      id: "contact",
      label: "Contact",
      icon: Phone,
      content: tabProps ? <ContactTabForm {...tabProps} /> : null,
    },
    {
      id: "billing",
      label: "Billing",
      icon: CreditCard,
      content: (
        <div className="max-w-[628px]">
          <h1 className="mb-[28px] text-[26px] font-bold leading-none text-[#111]">Billing</h1>
          <BillingScreen hideHeader />
        </div>
      ),
    },
    {
      id: "publishing",
      label: "Publishing",
      icon: Rocket,
      content: tabProps ? <PublishingTab {...tabProps} /> : null,
    },
  ]

  const footer = (
    <button
      type="button"
      className="flex h-[31px] w-[112px] items-center gap-[7px] rounded-[14px] px-[10px] text-left text-[14px] font-semibold leading-none text-[#666] hover:bg-[#eaeaea] hover:text-[#333]"
    >
      <LogOut className="h-[15px] w-[15px] shrink-0 stroke-[1.8]" />
      <span>Logout</span>
    </button>
  )

  if (isProjectLoading) {
    return (
      <SidebarDialog
        open={isOpen}
        onOpenChange={(open) => !open && closeSettings()}
        items={items.map((item) => ({
          ...item,
          content: (
            <div className="flex h-full items-center justify-center">
              <Loader message="Loading..." />
            </div>
          ),
        }))}
        title={project?.name || "Business"}
        activeItemId={activeTab}
        onActiveItemChange={(id) => setActiveTab(id as SettingsTab)}
        footer={footer}
        dialogTitle="Settings"
      />
    )
  }

  return (
    <SidebarDialog
      open={isOpen}
      onOpenChange={(open) => !open && closeSettings()}
      items={items}
      title={project?.name || "Business"}
      activeItemId={activeTab}
      onActiveItemChange={(id) => setActiveTab(id as SettingsTab)}
      footer={footer}
      dialogTitle="Settings"
    />
  )
}
