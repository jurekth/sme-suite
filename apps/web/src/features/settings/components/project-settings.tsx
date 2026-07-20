import { useParams } from "@tanstack/react-router";
import { Trans, useLingui } from "@lingui/react/macro";

import Loader from "@/components/loader";
import type { SidebarDialogItem } from "@/components/sidebar-dialog";
import { BillingScreen } from "@/features/billing/components/billing-screen";
import { useProject } from "@/hooks/use-project";

import { useSettingsStore } from "../lib/store";
import type { SettingsTabId, SettingsTabProps } from "../lib/types";
import { ContactTabForm } from "./tabs/contact-tab";
import { DomainTabForm } from "./tabs/domain-tab";
import { GeneralTabForm } from "./tabs/general-tab";
import { MembersTabForm } from "./tabs/members-tab";
import { PublishingTab } from "./tabs/publishing-tab";
import { SettingsDialog } from "./settings-dialog";

function BillingTab() {
  return (
    <div className="max-w-[628px]">
      <h1 className="mb-[28px] text-[26px] font-bold leading-none text-[#111]">
        <Trans>Billing</Trans>
      </h1>
      <BillingScreen hideHeader />
    </div>
  );
}

type ProjectSettingsDialogItem = Omit<SidebarDialogItem, "id"> & {
  id: SettingsTabId;
};

function buildSettingsItems(tabProps: SettingsTabProps | null): ProjectSettingsDialogItem[] {
  return [
    {
      id: "general",
      label: <Trans>General</Trans>,
      content: tabProps ? <GeneralTabForm {...tabProps} /> : null,
    },
    {
      id: "domain",
      label: <Trans>Domain</Trans>,
      content: tabProps ? <DomainTabForm {...tabProps} /> : null,
    },
    {
      id: "contact",
      label: <Trans>Contact</Trans>,
      content: tabProps ? <ContactTabForm {...tabProps} /> : null,
    },
    {
      id: "members",
      label: <Trans>Team</Trans>,
      content: tabProps ? <MembersTabForm {...tabProps} /> : null,
    },
    {
      id: "billing",
      label: <Trans>Billing</Trans>,
      content: <BillingTab />,
    },
    {
      id: "publishing",
      label: <Trans>Publishing</Trans>,
      content: tabProps ? <PublishingTab {...tabProps} /> : null,
    },
  ];
}

export function ProjectSettings() {
  const { t } = useLingui();
  const params = useParams({ strict: false });
  const projectId = useSettingsStore((state) => state.projectId) ?? params.projectId;
  const isOpen = useSettingsStore((state) => state.activeDialog === "project");
  const closeSettings = useSettingsStore((state) => state.closeSettings);

  const { data: project, refetch: refetchProject, isLoading: isProjectLoading } = useProject(projectId);

  if (!projectId) return null;

  const tabProps: SettingsTabProps | null = project
    ? { projectId, project, refetchProject }
    : null;

  const items = buildSettingsItems(tabProps);

  if (isProjectLoading) {
    return (
      <SettingsDialog<SettingsTabId>
        open={isOpen}
        onOpenChange={(open) => !open && closeSettings()}
        items={items.map((item) => ({
          ...item,
          content: (
            <div className="flex h-full items-center justify-center">
              <Loader message={t`Loading...`} />
            </div>
          ),
        }))}
        title={project?.name || t`Business`}
        defaultItemId="general"
        dialogTitle={t`Project settings`}
      />
    );
  }

  return (
    <SettingsDialog<SettingsTabId>
      open={isOpen}
      onOpenChange={(open) => !open && closeSettings()}
      items={items}
      title={project?.name || t`Business`}
      defaultItemId="general"
      dialogTitle={t`Project settings`}
    />
  );
}
