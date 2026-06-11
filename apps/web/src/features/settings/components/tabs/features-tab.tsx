import { useEffect, useState } from "react";

import { Switch } from "@/components/ui/switch";
import {
  buildProjectFeaturesPatch,
  normalizeProjectSettings,
} from "@sme-suite/domain/project-settings";

import { TabHeader } from "../shared";
import { SETTINGS_TAB_CONFIG } from "../../lib/settings-config";
import { useProjectUpdateMutation } from "../../lib/project-settings-mutations";
import type { SettingsTabProps } from "../../lib/types";

export function FeaturesTabForm({ projectId, project, refetchProject }: SettingsTabProps) {
  const updateProject = useProjectUpdateMutation(refetchProject);
  const projectFeatures = normalizeProjectSettings(project.settings).features;
  const [formsEnabled, setFormsEnabled] = useState<boolean>(projectFeatures?.forms ?? true);
  const [blogEnabled, setBlogEnabled] = useState<boolean>(projectFeatures?.blog ?? true);
  const [aiEnabled, setAiEnabled] = useState<boolean>(projectFeatures?.ai ?? true);

  useEffect(() => {
    const features = normalizeProjectSettings(project.settings).features;
    setFormsEnabled(features?.forms ?? true);
    setBlogEnabled(features?.blog ?? true);
    setAiEnabled(features?.ai ?? true);
  }, [project]);

  function handleToggleForms(value: boolean) {
    setFormsEnabled(value);
    updateProject.mutate({
      id: projectId,
      settings: buildProjectFeaturesPatch(project.settings?.features, {
        forms: value,
      }),
    });
  }

  function handleToggleBlog(value: boolean) {
    setBlogEnabled(value);
    updateProject.mutate({
      id: projectId,
      settings: buildProjectFeaturesPatch(project.settings?.features, {
        blog: value,
      }),
    });
  }

  function handleToggleAi(value: boolean) {
    setAiEnabled(value);
    updateProject.mutate({
      id: projectId,
      settings: buildProjectFeaturesPatch(project.settings?.features, {
        ai: value,
      }),
    });
  }

  const config = SETTINGS_TAB_CONFIG.features;

  return (
    <div className="max-w-[628px] space-y-8">
      <TabHeader title={config.title} description={config.description} />

      <div className="space-y-6">
        <div className="flex items-center justify-between rounded-xl border border-[#e5e5e5] bg-white p-4">
          <div>
            <div className="text-[15px] font-semibold text-[#111]">Forms</div>
            <p className="mt-1 text-[13px] font-medium text-[#666]">
              Enable the Forms feature to collect leads and customer inquiries.
            </p>
          </div>
          <Switch
            checked={formsEnabled}
            onCheckedChange={handleToggleForms}
            disabled={updateProject.isPending}
          />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#e5e5e5] bg-white p-4">
          <div>
            <div className="text-[15px] font-semibold text-[#111]">Blog</div>
            <p className="mt-1 text-[13px] font-medium text-[#666]">
              Enable the Blog feature to publish articles and updates.
            </p>
          </div>
          <Switch
            checked={blogEnabled}
            onCheckedChange={handleToggleBlog}
            disabled={updateProject.isPending}
          />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#e5e5e5] bg-white p-4">
          <div>
            <div className="text-[15px] font-semibold text-[#111]">AI</div>
            <p className="mt-1 text-[13px] font-medium text-[#666]">
              Enable the AI feature to power content suggestions and intelligent tools.
            </p>
          </div>
          <Switch
            checked={aiEnabled}
            onCheckedChange={handleToggleAi}
            disabled={updateProject.isPending}
          />
        </div>
      </div>
    </div>
  );
}
