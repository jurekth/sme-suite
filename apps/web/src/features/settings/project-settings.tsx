import { useState, useEffect } from "react"
import { useMutation, useQuery } from "@tanstack/react-query"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useParams } from "@tanstack/react-router"
import { toast } from "sonner"
import { LayoutDashboard, Phone, type LucideIcon } from "lucide-react" // Icons stay in Frontend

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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { orpc } from "@/utils/orpc"

// --- IMPORT FROM DB PACKAGE ---
import { 
  SETTINGS_CONFIG, 
  settingsFormSchema, 
  type SettingsFormValues,
  type IconName 
} from "@sme-suite/db/schema/settings"
import { useProject } from "@/hooks/use-project"

// 1. Icon Mapping (Frontend Only)
const ICON_MAP: Record<IconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  phone: Phone,
}

export function ProjectSettings() {
  const { projectId } = useParams({ from: '/_authenticated/project/$projectId/settings' })
  const [activeTab, setActiveTab] = useState<keyof typeof SETTINGS_CONFIG>("general")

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

  // 2. Use the Inferred Schema & Type
  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      name: "",
      description: "",
      contact: { email: "", phone: "", address: "" },
    },
  })

  // 3. Sync Data from DB to Form
  useEffect(() => {
    if (project) {
      form.reset({
        name: project.name,
        // @ts-ignore: Assuming 'description' is in your DB settings JSON
        description: project.settings?.description || "",
        // @ts-ignore: Assuming 'contact' is in your DB settings JSON
        contact: project.settings?.contact || { email: "", phone: "", address: "" },
      })
    }
  }, [project, form])

  function onSubmit(data: SettingsFormValues) {
    // Separate 'name' (root column) from 'settings' (jsonb column)
    const { name, ...settings } = data
    
    updateProject.mutate({
      id: projectId,
      name,
      settings: {
        ...project?.settings,
        ...settings, 
      },
    })
  }

  if (isProjectLoading) return <div>Loading...</div>

  const activeSection = SETTINGS_CONFIG[activeTab]

  return (
    <div className="flex h-screen w-full bg-background">
      
      {/* SIDEBAR TABS */}
      <aside className="w-[250px] border-r bg-muted/10 p-4 flex flex-col gap-2">
        <h2 className="px-2 mb-2 text-lg font-semibold tracking-tight">Settings</h2>
        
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
                                  type={fieldConfig.type} 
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

              <div className="flex justify-end sticky bottom-6 bg-background/80 backdrop-blur-sm p-4 border rounded-lg shadow-sm">
                <Button type="submit" disabled={updateProject.isPending}>
                  {updateProject.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>

            </form>
          </Form>
        </div>
      </main>
    </div>
  )
}