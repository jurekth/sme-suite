import { useState, useEffect } from "react"
import { useMutation } from "@tanstack/react-query"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useParams } from "@tanstack/react-router"
import { toast } from "sonner"
import {
  Building2,
  CircleUserRound,
  CreditCard,
  FileText,
  LogOut,
  Loader2,
  UsersRound,
  WalletCards,
  X,
  type LucideIcon,
} from "lucide-react"

// UI Components
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { orpc } from "@/utils/orpc"
import { BillingScreen } from "@/features/billing/billing-screen"

// --- IMPORT FROM DB PACKAGE ---
import {
  settingsFormSchema,
  type SettingsFormValues,
} from "@sme-suite/db/schema/settings"
import { useProject } from "@/hooks/use-project"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import { useSettingsStore } from "@/features/settings/store"

type SettingsTab = "profile" | "business" | "team" | "invoicing" | "payments" | "billing"
type SettingsJson = Partial<SettingsFormValues> & Record<string, unknown>

const SETTINGS_NAV: Array<{
  id: SettingsTab
  label: string
  icon: LucideIcon
}> = [
    { id: "profile", label: "Profile", icon: CircleUserRound },
    { id: "business", label: "Business details", icon: Building2 },
    { id: "team", label: "Team", icon: UsersRound },
    { id: "invoicing", label: "Invoicing", icon: FileText },
    { id: "payments", label: "payments", icon: WalletCards },
    { id: "billing", label: "Billing", icon: CreditCard },
  ]

const mutedSectionText = "text-[15px] leading-5 text-[#666]"
const formInputClass =
  "h-[38px] rounded-[19px] border-[#e0e0e0] bg-white px-4 text-[14px] font-semibold text-[#666] shadow-none focus-visible:border-[#cfcfcf] focus-visible:ring-0"
const formTextareaClass =
  "min-h-[58px] resize-none rounded-[18px] border-[#e0e0e0] bg-white px-4 py-2 text-[14px] font-semibold leading-[22px] text-[#666] shadow-none focus-visible:border-[#cfcfcf] focus-visible:ring-0"

function PlaceholderPanel({ title }: { title: string }) {
  return (
    <div className="pt-2">
      <h1 className="text-[26px] font-bold leading-none text-[#111]">{title}</h1>
      <div className="mt-10 rounded-[18px] border border-[#e5e5e5] bg-white p-6">
        <p className={mutedSectionText}>
          This settings area will use the same dialog frame. Business details are available now.
        </p>
      </div>
    </div>
  )
}

function getSettingsJson(settings: unknown): SettingsJson {
  if (settings && typeof settings === "object" && !Array.isArray(settings)) {
    return settings as SettingsJson
  }

  return {}
}

export function ProjectSettings() {
  const params = useParams({ strict: false })
  const projectId = useSettingsStore((state) => state.projectId) ?? params.projectId
  const isOpen = useSettingsStore((state) => state.isOpen)
  const closeSettings = useSettingsStore((state) => state.closeSettings)
  const [activeTab, setActiveTab] = useState<SettingsTab>("business")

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

  function onSubmit(data: SettingsFormValues) {
    // Separate 'name' and 'subdomain' (root columns) from 'settings' (jsonb column)
    const { name, subdomain, ...settings } = data
    const projectSettings = getSettingsJson(project?.settings)

    if (!projectId) {
      return
    }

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

  if (!projectId) {
    return null
  }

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
              {SETTINGS_NAV.map((item) => {
                const Icon = item.icon
                const isActive = activeTab === item.id

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={cn(
                      "flex h-[31px] w-[152px] items-center gap-[7px] rounded-[14px] px-[10px] text-left text-[14px] font-semibold leading-none text-[#666] transition-colors",
                      isActive ? "bg-[#e5e5e5] text-[#111]" : "hover:bg-[#eaeaea] hover:text-[#333]"
                    )}
                  >
                    <Icon className="h-[15px] w-[15px] shrink-0 stroke-[1.8]" />
                    <span>{item.label}</span>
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
              <div className="flex h-full items-center justify-center text-sm font-medium text-[#666]">
                Loading...
              </div>
            ) : activeTab === "business" ? (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-[628px]">
                  <h1 className="mb-[28px] text-[26px] font-bold leading-none text-[#111]">
                    Business details
                  </h1>

                  <div className="space-y-[22px]">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem className="space-y-[8px]">
                          <FormLabel className="text-[14px] font-semibold leading-none text-[#666]">
                            Business name
                          </FormLabel>
                          <FormControl>
                            <Input className={formInputClass} {...field} value={field.value ?? ""} />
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
                            Business description
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              className={formTextareaClass}
                              {...field}
                              value={field.value ?? ""}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="my-[46px] h-px bg-[#e0e0e0]" />

                  <section>
                    <h2 className="text-[15px] font-bold leading-none text-[#111]">Business contact</h2>
                    <p className={cn(mutedSectionText, "mt-[5px] font-semibold")}>
                      The primary contact information for your business.
                    </p>

                    <div className="mt-[28px] grid grid-cols-2 gap-[16px]">
                      <FormField
                        control={form.control}
                        name="contact.email"
                        render={({ field }) => (
                          <FormItem className="space-y-[8px]">
                            <FormLabel className="text-[14px] font-semibold leading-none text-[#666]">
                              Business email
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="email"
                                className={formInputClass}
                                {...field}
                                value={field.value ?? ""}
                              />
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
                            <FormLabel className="text-[14px] font-semibold leading-none text-[#666]">
                              Business phone number
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="tel"
                                placeholder="(555) 123 - 4567"
                                className={formInputClass}
                                {...field}
                                value={field.value ?? ""}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </section>

                  <div className="my-[38px] h-px bg-[#e0e0e0]" />

                  <section>
                    <h2 className="text-[15px] font-bold leading-none text-[#111]">Business address</h2>
                    <p className={cn(mutedSectionText, "mt-[5px] max-w-[620px] font-semibold")}>
                      We'll use this information for any address information you wish to share across your website,
                      invoicing, etc.
                    </p>

                    <FormField
                      control={form.control}
                      name="contact.address"
                      render={({ field }) => (
                        <FormItem className="mt-[24px] space-y-[8px]">
                          <FormLabel className="text-[14px] font-semibold leading-none text-[#666]">
                            Business address
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              className={cn(formTextareaClass, "min-h-[86px]")}
                              {...field}
                              value={field.value ?? ""}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </section>

                  <div className="mt-8 flex justify-end">
                    <Button
                      type="submit"
                      disabled={updateProject.isPending}
                      className="h-9 rounded-full px-5"
                    >
                      {updateProject.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                      {updateProject.isPending ? "Saving..." : "Save changes"}
                    </Button>
                  </div>
                </form>
              </Form>
            ) : activeTab === "billing" ? (
              <div className="max-w-[628px]">
                <h1 className="mb-[28px] text-[26px] font-bold leading-none text-[#111]">Billing</h1>
                <BillingScreen hideHeader />
              </div>
            ) : (
              <PlaceholderPanel title={SETTINGS_NAV.find((item) => item.id === activeTab)?.label ?? "Settings"} />
            )}
          </main>
        </div>
      </DialogContent>
    </Dialog>
  )
}
