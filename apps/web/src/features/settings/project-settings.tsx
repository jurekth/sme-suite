import { useState, useEffect } from "react"
import { useMutation } from "@tanstack/react-query"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useParams } from "@tanstack/react-router"
import { toast } from "sonner"
import { LayoutDashboard, Phone, Globe, Rocket, CreditCard, Languages, type LucideIcon, Loader2, ExternalLink, Plus, X } from "lucide-react"

// UI Components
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { orpc, queryClient } from "@/utils/orpc"
import { env } from "@sme-suite/env/web"
import { BillingScreen } from "@/features/billing/billing-screen"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// --- IMPORT FROM DB PACKAGE ---
import {
  SETTINGS_CONFIG,
  settingsFormSchema,
  type SettingsFormValues,
  type IconName
} from "@sme-suite/db/schema/settings"
import { useProject } from "@/hooks/use-project"
import { Sidebar, SidebarContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"

// 1. Icon Mapping (Frontend Only)
const ICON_MAP: Record<IconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  phone: Phone,
  globe: Globe,
  rocket: Rocket,
  creditCard: CreditCard,
  languages: Languages,
}

export function ProjectSettings() {
  const { projectId } = useParams({ from: '/_authenticated/project/$projectId/settings' })
  const [activeTab, setActiveTab] = useState<keyof typeof SETTINGS_CONFIG>("general")
  const [newLocale, setNewLocale] = useState("")

  const { data: project, refetch: refetchProject, isLoading: isProjectLoading } = useProject();

  const updateProject = useMutation(
    orpc.project.update.mutationOptions({
      onSuccess: () => {
        toast.success("Settings updated successfully")
        refetchProject()
      },
      onError: (error) => toast.error(error.message)
    })
  )

  const publishProject = useMutation(
    orpc.project.publish.mutationOptions({
      onSuccess: (data) => {
        toast.success(data.isPublished ? "Site published successfully!" : "Site unpublished")
        refetchProject()
        // Invalidate project queries
        queryClient.invalidateQueries({ queryKey: ['project'] })
      },
      onError: (error) => toast.error(error.message)
    })
  )

  // 2. Use the Inferred Schema & Type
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

  // 3. Sync Data from DB to Form
  useEffect(() => {
    if (project) {
      form.reset({
        name: project.name,
        subdomain: project.subdomain || "",
        // @ts-ignore: Assuming 'description' is in your DB settings JSON
        description: project.settings?.description || "",
        // @ts-ignore: Assuming 'contact' is in your DB settings JSON
        contact: project.settings?.contact || { email: "", phone: "", address: "" },
        i18n: {
          defaultLocale: project.settings?.i18n?.defaultLocale || "en",
          locales:
            project.settings?.i18n?.locales?.filter((locale: unknown): locale is string => typeof locale === "string" && locale.length > 0) || ["en"],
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

    if (!normalized) {
      return
    }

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

    const nextLocales = locales.filter((locale) => locale !== localeToRemove)
    form.setValue("i18n.locales", nextLocales, { shouldDirty: true, shouldValidate: true })

    if (defaultLocale === localeToRemove) {
      form.setValue("i18n.defaultLocale", nextLocales[0], { shouldDirty: true, shouldValidate: true })
    }
  }

  function onSubmit(data: SettingsFormValues) {
    // Separate 'name' and 'subdomain' (root columns) from 'settings' (jsonb column)
    const { name, subdomain, ...settings } = data

    updateProject.mutate({
      id: projectId,
      name,
      subdomain: subdomain || null,
      settings: {
        ...project?.settings,
        ...settings,
      },
    })
  }

  function handlePublish() {
    publishProject.mutate({
      id: projectId,
      publish: true,
    })
  }

  function handleUnpublish() {
    publishProject.mutate({
      id: projectId,
      publish: false,
    })
  }

  if (isProjectLoading) return <div>Loading...</div>

  const activeSection = SETTINGS_CONFIG[activeTab]
  const isPublished = project?.isPublished ?? false
  const publicDomain = env.VITE_PUBLIC_DOMAIN
  const siteUrl = project?.subdomain ? `http://${project.subdomain}.${publicDomain}` : null

  return (
    <div className="flex h-screen w-full bg-background">

      {/* SIDEBAR TABS */}
      <aside className="w-[250px] border-r bg-muted/10 p-4 flex flex-col gap-2">
        <h2 className="px-2 mb-2 text-lg font-semibold tracking-tight">Settings</h2>


        <Sidebar collapsible="none" className="w-100 border-r h-full bg-background overflow-hidden">


          <SidebarContent className="relative overflow-hidden">
            <SidebarMenu className="px-2">
              {Object.entries(SETTINGS_CONFIG).map(([key, section]) => {
                const uniqueKey = key
                const Icon = ICON_MAP[section.icon]
                return (
                  <SidebarMenuItem key={uniqueKey}>
                    <SidebarMenuButton
                      tooltip={section.title}
                      onClick={() => setActiveTab(key as keyof typeof SETTINGS_CONFIG)}
                      className="group/menu-btn justify-between flex items-center gap-2"
                    >
                      <div className="flex items-center gap-2">
                        {section.icon && <Icon className="w-[20px]" />}
                        <span className="transition-transform duration-200 group-hover/menu-btn:translate-x-1">
                          {section.title}
                        </span>
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>

        {Object.entries(SETTINGS_CONFIG).map(([key, section]) => {
          // Resolve Icon from Map
          const Icon = ICON_MAP[section.icon]
          const isActive = activeTab === key

          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key as keyof typeof SETTINGS_CONFIG)}
              className={cn(
                "group flex w-full items-center gap-2 rounded-md p-2 text-sm font-medium transition-all duration-200 outline-none",
                "hover:bg-accent hover:text-accent-foreground text-muted-foreground",
                isActive ? "bg-accent text-accent-foreground shadow-sm" : "bg-transparent"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="transition-transform duration-200 group-hover:translate-x-1">
                {section.title}
              </span>
            </button>
          )
        })}
      </aside>

      {/* FORM CONTENT */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-2xl mx-auto">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

              <div className="mb-6">
                <h1 className="text-2xl font-bold">{activeSection.title}</h1>
                <p className="text-muted-foreground">{activeSection.description}</p>
              </div>

              {/* Billing Section */}
              {activeTab === "billing" ? (
                <div className="-mt-12">
                  <BillingScreen hideHeader />
                </div>
              ) : activeTab === "publishing" ? (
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
                        Published on {new Date(project.publishedAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    )}
                  </CardContent>
                  <CardFooter className="flex gap-2">
                    {isPublished ? (
                      <Button
                        type="button"
                        variant="destructive"
                        onClick={handleUnpublish}
                        disabled={publishProject.isPending}
                      >
                        {publishProject.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Unpublish Site
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        onClick={handlePublish}
                        disabled={publishProject.isPending || !project?.subdomain}
                      >
                        {publishProject.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Publish Site
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ) : activeTab === "domain" ? (
                /* Domain Section - Subdomain Input */
                <Card>
                  <CardHeader>
                    <CardTitle>{activeSection.title}</CardTitle>
                    <CardDescription>{activeSection.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="subdomain"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subdomain</FormLabel>
                          <FormControl>
                            <div className="flex">
                              <Input
                                placeholder="mysite"
                                className="rounded-r-none border-r-0"
                                {...field}
                                value={field.value ?? ""}
                                onChange={(e) => {
                                  // Auto-lowercase and remove invalid characters
                                  const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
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
                        </FormItem>
                      )}
                    />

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
                  </CardContent>
                </Card>
              ) : activeTab === "languages" ? (
                <Card>
                  <CardHeader>
                    <CardTitle>{activeSection.title}</CardTitle>
                    <CardDescription>{activeSection.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-3">
                      <FormLabel>Supported Languages</FormLabel>
                      <div className="flex gap-2">
                        <Input
                          placeholder="e.g. en, de, fr"
                          value={newLocale}
                          onChange={(e) => setNewLocale(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault()
                              addLocale()
                            }
                          }}
                        />
                        <Button type="button" variant="outline" onClick={addLocale}>
                          <Plus className="h-4 w-4" />
                          Add
                        </Button>
                      </div>
                      <FormDescription>
                        Add locale codes like <code>en</code>, <code>de</code>, or <code>en-us</code>.
                      </FormDescription>
                    </div>

                    <div className="space-y-3">
                      <FormLabel>Configured Languages</FormLabel>
                      <div className="flex flex-wrap gap-2">
                        {locales.map((locale) => (
                          <Badge
                            key={locale}
                            variant={locale === defaultLocale ? "default" : "secondary"}
                            className="flex items-center gap-2 px-3 py-1"
                          >
                            <span className="uppercase">{locale}</span>
                            {locale === defaultLocale ? (
                              <span className="text-[10px] uppercase opacity-80">Default</span>
                            ) : null}
                            <button
                              type="button"
                              className="rounded-sm opacity-80 hover:opacity-100"
                              onClick={() => removeLocale(locale)}
                              aria-label={`Remove ${locale}`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <FormField
                      control={form.control}
                      name="i18n.defaultLocale"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Default Language</FormLabel>
                          <Select
                            value={field.value || locales[0]}
                            onValueChange={(value) => field.onChange(value)}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a default language" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {locales.map((locale) => (
                                <SelectItem key={locale} value={locale}>
                                  {locale.toUpperCase()}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Missing translations will fall back to this language.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              ) : (
                /* Standard Fields Card */
                <Card>
                  <CardHeader>
                    <CardTitle>{activeSection.title}</CardTitle>
                    <CardDescription>{activeSection.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">

                    {/* Dynamic Fields Loop */}
                    {Object.entries(activeSection.fields).map(([fieldKey, fieldConfig]) => {

                      // Logic to handle Field Names correctly for Nested Objects
                      // If we are in 'contact' tab, fieldName is 'contact.email'
                      // If in 'general', fieldName is 'name' (root) or 'description' (root)
                      const fieldName = activeTab === "contact"
                        ? `${activeTab}.${fieldKey}`
                        : fieldKey

                      return (
                        <FormField
                          key={fieldKey}
                          control={form.control}
                          // @ts-ignore - TS has trouble with dynamic path strings, but this is type-safe via Zod
                          name={fieldName}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{fieldConfig.label}</FormLabel>
                              <FormControl>
                                {fieldConfig.type === "textarea" ? (
                                  <Textarea
                                    placeholder={fieldConfig.placeholder}
                                    className="resize-none min-h-[100px]"
                                    {...field}
                                    value={field.value as string ?? ""}
                                  />
                                ) : (
                                  <Input
                                    type={fieldConfig.type === "subdomain" ? "text" : fieldConfig.type}
                                    placeholder={fieldConfig.placeholder}
                                    {...field}
                                    value={field.value as string ?? ""}
                                  />
                                )}
                              </FormControl>
                              {fieldConfig.description && (
                                <FormDescription>{fieldConfig.description}</FormDescription>
                              )}
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )
                    })}
                  </CardContent>
                </Card>
              )}

              {/* Save Button - Only show for non-publishing and non-billing tabs */}
              {activeTab !== "publishing" && activeTab !== "billing" && (
                <div className="flex justify-end sticky bottom-6 bg-background/80 backdrop-blur-sm p-4 border rounded-lg shadow-sm">
                  <Button type="submit" disabled={updateProject.isPending}>
                    {updateProject.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              )}

            </form>
          </Form>
        </div>
      </main>
    </div>
  )
}
