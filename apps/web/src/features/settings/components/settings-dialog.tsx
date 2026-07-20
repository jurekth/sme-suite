import { useEffect, useState } from "react";

import {
  SidebarDialog,
  type SidebarDialogItem,
} from "@/components/sidebar-dialog";

interface SettingsDialogProps<TItemId extends string> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: Array<Omit<SidebarDialogItem, "id"> & { id: TItemId }>;
  title: React.ReactNode;
  dialogTitle: string;
  defaultItemId: TItemId;
}
/**
 * Shared shell for project and account settings. Each settings feature owns
 * its data and tab content; this component owns only dialog navigation state.
 */
export function SettingsDialog<TItemId extends string>({
  open,
  onOpenChange,
  items,
  title,
  dialogTitle,
  defaultItemId,
}: SettingsDialogProps<TItemId>) {
  const [activeItemId, setActiveItemId] = useState<TItemId>(defaultItemId);

  useEffect(() => {
    if (open) setActiveItemId(defaultItemId);
  }, [defaultItemId, open]);

  return (
    <SidebarDialog
      open={open}
      onOpenChange={onOpenChange}
      items={items}
      title={title}
      activeItemId={activeItemId}
      onActiveItemChange={(id) => setActiveItemId(id as TItemId)}
      dialogTitle={dialogTitle}
    />
  );
}
