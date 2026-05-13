import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { toast } from "@/components/ui/toast";
import { useSettingsStore } from "@/features/settings/lib/store";
import { orpc, queryClient } from "@/utils/orpc";
import {
  buildGeneralProjectSettingsPatch,
  GeneralProjectSettingsFormSchema,
  normalizeProjectSettings,
  type GeneralProjectSettingsFormValues,
} from "@sme-suite/domain/project-settings";

import { TabHeader, SaveButton } from "../shared";
import { SETTINGS_TAB_CONFIG } from "../../lib/settings-config";
import { useProjectUpdateMutation } from "../../lib/project-settings-mutations";
import type { SettingsTabProps } from "../../lib/types";

export function GeneralTabForm({ projectId, project, refetchProject }: SettingsTabProps) {
  const navigate = useNavigate();
  const closeSettings = useSettingsStore((state) => state.closeSettings);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");
  const settings = normalizeProjectSettings(project.settings);

  const deleteProjectMutation = useMutation(
    orpc.project.delete.mutationOptions({
      onSuccess: () => {
        toast.success("Project deleted successfully");
        closeSettings();
        navigate({ to: "/" });
        queryClient.invalidateQueries({ queryKey: ["project"] });
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const updateProject = useProjectUpdateMutation(refetchProject);

  const form = useForm<GeneralProjectSettingsFormValues>({
    resolver: zodResolver(GeneralProjectSettingsFormSchema),
    defaultValues: {
      name: project.name,
      description: settings.description || "",
      profile: {
        category: settings.profile?.category || "",
        audience: settings.profile?.audience || "",
        location: settings.profile?.location || "",
        offerings: (settings.profile?.offerings ?? []).join("\n"),
        goals: (settings.profile?.goals ?? []).join("\n"),
      },
    },
  });

  useEffect(() => {
    const settings = normalizeProjectSettings(project.settings);
    form.reset({
      name: project.name,
      description: settings.description || "",
      profile: {
        category: settings.profile?.category || "",
        audience: settings.profile?.audience || "",
        location: settings.profile?.location || "",
        offerings: (settings.profile?.offerings ?? []).join("\n"),
        goals: (settings.profile?.goals ?? []).join("\n"),
      },
    });
  }, [project, form]);

  function onSubmit(data: GeneralProjectSettingsFormValues) {
    updateProject.mutate({
      id: projectId,
      name: data.name,
      settings: buildGeneralProjectSettingsPatch({
        description: data.description,
        profile: data.profile,
      }),
    });
  }

  const config = SETTINGS_TAB_CONFIG.general;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-[628px]">
        <TabHeader title={config.title} description={config.description} />
        <div className="space-y-[22px]">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Project Name</FormLabel>
                <FormControl>
                  <Input {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid gap-[22px] md:grid-cols-2">
            <FormField
              control={form.control}
              name="profile.category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value ?? ""} placeholder="Local service, nonprofit, creator" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="profile.location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value ?? ""} placeholder="City, region, or online" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="profile.audience"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Audience</FormLabel>
                <FormControl>
                  <Textarea {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid gap-[22px] md:grid-cols-2">
            <FormField
              control={form.control}
              name="profile.offerings"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Offerings</FormLabel>
                  <FormControl>
                    <Textarea {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="profile.goals"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Goals</FormLabel>
                  <FormControl>
                    <Textarea {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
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
              variant="secondary"
              className="mt-2"
              placeholder={project.name}
              value={deleteConfirmName}
              onChange={(event) => setDeleteConfirmName(event.target.value)}
            />
          </CardContent>
          <CardFooter>
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={deleteConfirmName !== project.name}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Project
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Are you absolutely sure?</DialogTitle>
                  <DialogDescription>
                    This will permanently delete <span className="font-semibold">{project.name}</span> and all associated data. This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="secondary">Cancel</Button>
                  </DialogClose>
                  <Button
                    variant="destructive"
                    disabled={deleteProjectMutation.isPending}
                    onClick={() => {
                      deleteProjectMutation.mutate({ id: projectId });
                    }}
                  >
                    {deleteProjectMutation.isPending ? "Deleting..." : "Delete Project"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardFooter>
        </Card>
      </div>
    </Form>
  );
}
