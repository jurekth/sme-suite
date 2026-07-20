import { Trans, useLingui } from "@lingui/react/macro";

import type { SidebarDialogItem } from "@/components/sidebar-dialog";
import { SettingsDialog } from "@/features/settings/components/settings-dialog";
import { useSettingsStore } from "@/features/settings/lib/store";
import { authClient } from "@/lib/auth-client";

import { AccountPreferencesTab } from "./tabs/account-preferences-tab";
import { AccountProfileTab } from "./tabs/account-profile-tab";
import { AccountSecurityTab } from "./tabs/account-security-tab";

type AccountSettingsTabId = "profile" | "security" | "preferences";

export function AccountSettings() {
  const { t } = useLingui();
  const { data: session } = authClient.useSession();
  const isOpen = useSettingsStore((state) => state.activeDialog === "account");
  const closeSettings = useSettingsStore((state) => state.closeSettings);

  const items: Array<SidebarDialogItem & { id: AccountSettingsTabId }> = [
    {
      id: "profile",
      label: <Trans>Profile</Trans>,
      content: <AccountProfileTab />,
    },
    {
      id: "security",
      label: <Trans>Security</Trans>,
      content: <AccountSecurityTab />,
    },
    {
      id: "preferences",
      label: <Trans>Preferences</Trans>,
      content: <AccountPreferencesTab />,
    },
  ];

  return (
    <SettingsDialog<AccountSettingsTabId>
      open={isOpen}
      onOpenChange={(open) => !open && closeSettings()}
      items={items}
      title={session?.user.name || t`My Account`}
      defaultItemId="profile"
      dialogTitle={t`Account settings`}
    />
  );
}
