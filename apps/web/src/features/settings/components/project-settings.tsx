import { useState, useEffect } from "react"
import { useMutation } from "@tanstack/react-query"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useParams } from "@tanstack/react-router"
import { toast } from "sonner"
import Loader from "@/components/loader"
import {
  Globe,
  LayoutDashboard,
  CreditCard,
  Languages,
  Rocket,
  Phone,
  LogOut,
  Loader2,
  ExternalLink,
  Plus,
  X,
  type LucideIcon,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { orpc, queryClient } from "@/utils/orpc"
import { env } from "@sme-suite/env/web"
import { BillingScreen } from "@/features/billing/components/billing-screen"
import {
  SETTINGS_CONFIG,
  settingsFormSchema,
  type SettingsFormValues,
  type IconName,
} from "@sme-suite/db/schema/settings"
import { useProject } from "@/hooks/use-project"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import { useSettingsStore } from "@/features/settings/lib/store"

type SettingsTab = keyof typeof SETTINGS_CONFIG
type SettingsJson = Partial<SettingsFormValues> & Record<string, unknown>

const ICON_MAP: Record<IconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  phone: Phone,
  globe: Globe,
  rocket: Rocket,
  creditCard: CreditCard,
  languages: Languages,
}

export function ProjectSettings() {
  const params = useParams({ strict: false })
  const projectId = useSettingsStore((state) => state.projectId) ?? params.projectId
  const isOpen = useSettingsStore((state) => state.isOpen)
  const closeSettings = useSettingsStore((state) => state.closeSettings)
  const [activeTab, setActiveTab] = useState<SettingsTab>("general")
  const [newLocale, setNewLocale] = useState("")

  const { data: project, refetch: refetchProject, isLoading: isProjectLoading } = useProject(projectId)

  const updateProject = useMutation(
    orpc.project.update.mutationOptions({
      onSuccess: () => {
        toast.success("Settings updated successfully")
        refetchProject()
      },
      onError: (error) => toast.error(error.message),
    }),
  )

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

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      name: "",
      subdomain: "",
      description: "",
      contact: { email: "", phone: "", address: "" },
      i18n: { defaultLocale: "en", locales: ["en"] },
    },
  })

  useEffect(() => {
    if (project) {
      const projectSettings = getSettingsJson(project.settings)

      form.reset({
        name: project.name,
        subdomain: project.subdomain || "",
        description: projectSettings.description || "",
        contact: projectSettings.contact || { email: "", phone: "", address: "" },
        i18n: {
          defaultLocale: projectSettings.i18n?.defaultLocale || "en",
          locales:
            projectSettings.i18n?.locales?.filter((locale: unknown): locale is string => typeof locale === "string" && locale.length > 0) || ["en"],
        },
      })
    }
  }, [project, form])

  const locales = form.watch("i18n.locales") || ["en"]
  const defaultLocale = form.watch("i18n.defaultLocale") || locales[0] || "en"

  function normalizeLocaleCode(value: string) {
    return value.trim().toLowerCase().replace(/_/g, "-")
  }

  function addLocale() {
    const normalized = normalizeLocaleCode(newLocale)
    if (!normalized) return
    if (!/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(normalized)) {
      toast.error("Use a valid locale code like en, de, or en-us")
      return
    }
    if (locales.includes(normalized)) {
      toast.error("Locale already added")
      return
    }
    const nextLocales = [...locales, normalized]
    form.setValue("i18n.locales", nextLocales, { shouldDirty: true, shouldValidate: true })
    if (!defaultLocale) {
      form.setValue("i18n.defaultLocale", normalized, { shouldDirty: true, shouldValidate: true })
    }
    setNewLocale("")
  }

  function removeLocale(localeToRemove: string) {
    if (locales.length === 1) {
      toast.error("At least one locale is required")
      return
    }
    const nextLocales = locales.filter((l) => l !== localeToRemove)
    form.setValue("i18n.locales", nextLocales, { shouldDirty: true, shouldValidate: true })
    if (defaultLocale === localeToRemove) {
      form.setValue("i18n.defaultLocale", nextLocales[0], { shouldDirty: true, shouldValidate: true })
    }
  }

  function onSubmit(data: SettingsFormValues) {
    const { name, subdomain, ...settings } = data
    const projectSettings = getSettingsJson(project?.settings)

    if (!projectId) return

    updateProject.mutate({
      id: projectId,
      name,
      subdomain: subdomain || null,
      settings: {
        ...projectSettings,
        ...settings,
      },
    })
  }

  function handlePublish() {
    if (!projectId) return
    publishProject.mutate({ id: projectId, publish: true })
  }

  function handleUnpublish() {
    if (!projectId) return
    publishProject.mutate({ id: projectId, publish: false })
  }

  if (!projectId) return null

  const activeSection = SETTINGS_CONFIG[activeTab]
  const isPublished = project?.isPublished ?? false
  const publicDomain = env.VITE_PUBLIC_DOMAIN
  const siteUrl = project?.subdomain ? `http://${project.subdomain}.${publicDomain}` : null

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeSettings()}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-black/35"
        className="h-[640px] max-h-[calc(100vh-8px)] w-[960px] max-w-[calc(100vw-8px)] overflow-hidden rounded-[24px] border-0 bg-white p-0 shadow-2xl sm:max-w-[calc(100vw-8px)]"
      >
        <DialogTitle className="sr-only">Settings</DialogTitle>
        <div className="grid h-full grid-cols-[220px_minmax(0,1fr)] bg-white">
          <aside className="flex min-h-0 flex-col bg-[#f2f2f2] border-r border-sidebar-border px-[14px] pb-[18px] pt-[26px]">
            <div className="mb-[22px] px-3 text-[14px] font-bold leading-none text-[#111]">
              {project?.name || "Business"}
            </div>

            <nav className="space-y-[2px]" aria-label="Settings sections">
              {Object.entries(SETTINGS_CONFIG).map(([key, section]) => {
                const Icon = ICON_MAP[section.icon]
                const isActive = activeTab === key

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key as SettingsTab)}
                    className={cn(
                      "flex h-[31px] w-[152px] items-center gap-[7px] rounded-[14px] px-[10px] text-left text-[14px] font-semibold leading-none text-[#666] transition-colors",
                      isActive ? "bg-[#e5e5e5] text-[#111]" : "hover:bg-[#eaeaea] hover:text-[#333]",
                    )}
                  >
                    <Icon className="h-[15px] w-[15px] shrink-0 stroke-[1.8]" />
                    <span>{section.title}</span>
                  </button>
                )
              })}
            </nav>

            <button
              type="button"
              className="mt-auto flex h-[31px] w-[112px] items-center gap-[7px] rounded-[14px] px-[10px] text-left text-[14px] font-semibold leading-none text-[#666] hover:bg-[#eaeaea] hover:text-[#333]"
            >
              <LogOut className="h-[15px] w-[15px] shrink-0 stroke-[1.8]" />
              <span>Logout</span>
            </button>
          </aside>

          <main className="relative min-h-0 overflow-y-auto px-[56px] pb-10 pt-[64px]">
            <button
              type="button"
              aria-label="Close settings"
              onClick={closeSettings}
              className="absolute right-[15px] top-[15px] flex h-8 w-8 items-center justify-center rounded-full bg-[#f2f2f2] text-[#777] transition-colors hover:bg-[#e7e7e7] hover:text-[#111]"
            >
              <X className="h-[16px] w-[16px]" />
            </button>

            {isProjectLoading ? (
              <div className="flex h-full items-center justify-center">
                <Loader message="Loading..." />
              </div>
            ) : activeTab === "billing" ? (
              <div className="max-w-[628px]">
                <h1 className="mb-[28px] text-[26px] font-bold leading-none text-[#111]">Billing</h1>
                <BillingScreen hideHeader />
              </div>
            ) : activeTab === "publishing" ? (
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
                      <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <a
                          href={siteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline flex items-center gap-1"
                        >
                          {siteUrl}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                    {!project?.subdomain && (
                      <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                        <p className="text-sm text-yellow-600 dark:text-yellow-500">
                          Set up a subdomain in the Domain section before publishing your site.
                        </p>
                      </div>
                    )}
                    {project?.publishedAt && isPublished && (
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
                      <Button type="button" onClick={handlePublish} disabled={publishProject.isPending || !project?.subdomain}>
                        {publishProject.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Publish Site
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              </div>
            ) : activeTab === "languages" ? (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-[628px]">
                  <h1 className="mb-[28px] text-[26px] font-bold leading-none text-[#111]">
                    Languages
                  </h1>
                  <p className="text-[15px] leading-5 text-[#666] font-semibold">
                    Configure which content languages are available in the editor and on published pages.
                  </p>

                  <div className="my-[28px] space-y-[22px]">
                    <FormField
                      control={form.control}
                      name="i18n.defaultLocale"
                      render={({ field }) => (
                        <FormItem className="space-y-[8px]">
                          <FormLabel className="text-[14px] font-semibold leading-none text-[#666]">
                            Default language
                          </FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger className="h-[38px] rounded-[19px] border-[#e0e0e0] bg-white px-4 text-[14px] font-semibold text-[#666]">
                              <SelectValue placeholder="Select default locale" />
                            </SelectTrigger>
                            <SelectContent>
                              {locales.map((locale) => (
                                <SelectItem key={locale} value={locale}>
                                  {locale}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-[12px]">
                      <FormLabel className="text-[14px] font-semibold leading-none text-[#666]">
                        Supported languages
                      </FormLabel>
                      <div className="flex flex-wrap gap-2">
                        {locales.map((locale) => (
                          <Badge
                            key={locale}
                            variant={locale === defaultLocale ? "default" : "secondary"}
                            className="gap-1 px-3 py-1 text-sm"
                          >
                            {locale}
                            {locale !== defaultLocale && (
                              <button
                                type="button"
                                onClick={() => removeLocale(locale)}
                                className="ml-1 hover:text-destructive"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            )}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="e.g. de, fr, en-us"
                          value={newLocale}
                          onChange={(e) => setNewLocale(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLocale())}
                          className="h-[38px] rounded-[19px] border-[#e0e0e0] bg-white px-4 text-[14px] font-semibold text-[#666] shadow-none focus-visible:border-[#cfcfcf] focus-visible:ring-0"
                        />
                        <Button type="button" variant="outline" onClick={addLocale} className="rounded-full">
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex justify-end">
                    <Button type="submit" disabled={updateProject.isPending} className="h-9 rounded-full px-5">
                      {updateProject.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                      {updateProject.isPending ? "Saving..." : "Save changes"}
                    </Button>
                  </div>
                </form>
              </Form>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-[628px]">
                  <h1 className="mb-[28px] text-[26px] font-bold leading-none text-[#111]">
                    {activeSection.title}
                  </h1>
                  <p className="text-[15px] leading-5 text-[#666] font-semibold mb-[28px]">
                    {activeSection.description}
                  </p>

                  <div className="space-y-[22px]">
                    {activeTab === "general" && (
                      <>
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem className="space-y-[8px]">
                              <FormLabel className="text-[14px] font-semibold leading-none text-[#666]">
                                Project Name
                              </FormLabel>
                              <FormControl>
                                <Input className="h-[38px] rounded-[19px] border-[#e0e0e0] bg-white px-4 text-[14px] font-semibold text-[#666] shadow-none focus-visible:border-[#cfcfcf] focus-visible:ring-0" {...field} value={field.value ?? ""} />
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
                              <FormLabel className="text-[14px] font-semibold leading-none text-[#666]">
                                Description
                              </FormLabel>
                              <FormControl>
                                <Textarea
                                  className="min-h-[58px] resize-none rounded-[18px] border-[#e0e0e0] bg-white px-4 py-2 text-[14px] font-semibold leading-[22px] text-[#666] shadow-none focus-visible:border-[#cfcfcf] focus-visible:ring-0"
                                  {...field}
                                  value={field.value ?? ""}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </>
                    )}

                    {activeTab === "domain" && (
                      <FormField
                        control={form.control}
                        name="subdomain"
                        render={({ field }) => (
                          <FormItem className="space-y-[8px]">
                            <FormLabel className="text-[14px] font-semibold leading-none text-[#666]">
                              Subdomain
                            </FormLabel>
                            <FormControl>
                              <div className="flex">
                                <Input
                                  placeholder="mysite"
                                  className="rounded-r-none border-r-0 h-[38px] border-[#e0e0e0] bg-white px-4 text-[14px] font-semibold text-[#666] shadow-none focus-visible:border-[#cfcfcf] focus-visible:ring-0"
                                  {...field}
                                  value={field.value ?? ""}
                                  onChange={(e) => {
                                    const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")
                                    field.onChange(value)
                                  }}
                                />
                                <div className="flex items-center px-3 bg-muted border border-l-0 rounded-r-md text-sm text-muted-foreground">
                                  .{publicDomain}
                                </div>
                              </div>
                            </FormControl>
                            <FormDescription>
                              Choose a unique subdomain for your site. Use only lowercase letters, numbers, and hyphens.
                            </FormDescription>
                            <FormMessage />
                            {form.watch("subdomain") && (
                              <div className="p-3 bg-muted rounded-lg">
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
                    )}

                    {activeTab === "contact" && (
                      <>
                        <div className="grid grid-cols-2 gap-[16px]">
                          <FormField
                            control={form.control}
                            name="contact.email"
                            render={({ field }) => (
                              <FormItem className="space-y-[8px]">
                                <FormLabel className="text-[14px] font-semibold leading-none text-[#666]">Email Address</FormLabel>
                                <FormControl>
                                  <Input type="email" placeholder="contact@example.com" className="h-[38px] rounded-[19px] border-[#e0e0e0] bg-white px-4 text-[14px] font-semibold text-[#666] shadow-none focus-visible:border-[#cfcfcf] focus-visible:ring-0" {...field} value={field.value ?? ""} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="contact.phone"
                            render={({ field }) => (
                              <FormItem className="space-y-[8px]">
                                <FormLabel className="text-[14px] font-semibold leading-none text-[#666]">Phone Number</FormLabel>
                                <FormControl>
                                  <Input type="tel" placeholder="+1 (555) 000-0000" className="h-[38px] rounded-[19px] border-[#e0e0e0] bg-white px-4 text-[14px] font-semibold text-[#666] shadow-none focus-visible:border-[#cfcfcf] focus-visible:ring-0" {...field} value={field.value ?? ""} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={form.control}
                          name="contact.address"
                          render={({ field }) => (
                            <FormItem className="space-y-[8px]">
                              <FormLabel className="text-[14px] font-semibold leading-none text-[#666]">Address</FormLabel>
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
                      </>
                    )}
                  </div>

                  <div className="mt-8 flex justify-end">
                    <Button type="submit" disabled={updateProject.isPending} className="h-9 rounded-full px-5">
                      {updateProject.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                      {updateProject.isPending ? "Saving..." : "Save changes"}
                    </Button>
                  </div>
                </form>
              </Form>
            )}
          </main>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function getSettingsJson(settings: unknown): SettingsJson {
  if (settings && typeof settings === "object" && !Array.isArray(settings)) {
    return settings as SettingsJson
  }
  return {}
}
