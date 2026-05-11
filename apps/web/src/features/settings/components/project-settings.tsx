import { useState } from "react";
import { useParams } from "@tanstack/react-router";
import { LogOut } from "lucide-react";

import Loader from "@/components/loader";
import { SidebarDialog } from "@/components/sidebar-dialog";
import type { SidebarDialogItem } from "@/components/sidebar-dialog";
import { BillingScreen } from "@/features/billing/components/billing-screen";
import { useProject } from "@/hooks/use-project";

import { useSettingsStore } from "../lib/store";
import { SETTINGS_TAB_CONFIG } from "../lib/settings-config";
import type { SettingsTabId, SettingsTabProps } from "../lib/types";
import { ContactTabForm } from "./tabs/contact-tab";
import { DomainTabForm } from "./tabs/domain-tab";
import { FeaturesTabForm } from "./tabs/features-tab";
import { GeneralTabForm } from "./tabs/general-tab";
import { PublishingTab } from "./tabs/publishing-tab";

function BillingTab() {
  const config = SETTINGS_TAB_CONFIG.billing;

  return (
    <div className="max-w-[628px]">
      <h1 className="mb-[28px] text-[26px] font-bold leading-none text-[#111]">
        {config.title}
      </h1>
      <BillingScreen hideHeader />
    </div>
  );
}

function SettingsFooter() {
  return (
    <button
      type="button"
      className="flex h-[31px] w-[112px] items-center gap-[7px] rounded-[14px] px-[10px] text-left text-[14px] font-semibold leading-none text-[#666] hover:bg-[#eaeaea] hover:text-[#333]"
    >
      <LogOut className="h-[15px] w-[15px] shrink-0 stroke-[1.8]" />
      <span>Logout</span>
    </button>
  );
}

function buildSettingsItems(tabProps: SettingsTabProps | null): SidebarDialogItem[] {
  return [
    {
      id: "general",
      label: SETTINGS_TAB_CONFIG.general.title,
      content: tabProps ? <GeneralTabForm {...tabProps} /> : null,
    },
    {
      id: "domain",
      label: SETTINGS_TAB_CONFIG.domain.title,
      content: tabProps ? <DomainTabForm {...tabProps} /> : null,
    },
    {
      id: "contact",
      label: SETTINGS_TAB_CONFIG.contact.title,
      content: tabProps ? <ContactTabForm {...tabProps} /> : null,
    },
    {
      id: "features",
      label: SETTINGS_TAB_CONFIG.features.title,
      content: tabProps ? <FeaturesTabForm {...tabProps} /> : null,
    },
    {
      id: "billing",
      label: SETTINGS_TAB_CONFIG.billing.title,
      content: <BillingTab />,
    },
    {
      id: "publishing",
      label: SETTINGS_TAB_CONFIG.publishing.title,
      content: tabProps ? <PublishingTab {...tabProps} /> : null,
    },
  ];
}

export function ProjectSettings() {
  const params = useParams({ strict: false });
  const projectId = useSettingsStore((state) => state.projectId) ?? params.projectId;
  const isOpen = useSettingsStore((state) => state.isOpen);
  const closeSettings = useSettingsStore((state) => state.closeSettings);
  const [activeTab, setActiveTab] = useState<SettingsTabId>("general");

  const { data: project, refetch: refetchProject, isLoading: isProjectLoading } = useProject(projectId);

  if (!projectId) return null;

  const tabProps: SettingsTabProps | null = project
    ? { projectId, project, refetchProject }
    : null;

  const items = buildSettingsItems(tabProps);
  const footer = <SettingsFooter />;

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
        onActiveItemChange={(id) => setActiveTab(id as SettingsTabId)}
        footer={footer}
        dialogTitle="Settings"
      />
    );
  }

  return (
    <SidebarDialog
      open={isOpen}
      onOpenChange={(open) => !open && closeSettings()}
      items={items}
      title={project?.name || "Business"}
      activeItemId={activeTab}
      onActiveItemChange={(id) => setActiveTab(id as SettingsTabId)}
      footer={footer}
      dialogTitle="Settings"
    />
  );
}
