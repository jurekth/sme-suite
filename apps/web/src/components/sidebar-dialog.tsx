import * as React from "react";
import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLingui } from "@lingui/react/macro";

export interface SidebarDialogItem {
  id: string;
  label: React.ReactNode;
  content: React.ReactNode;
  icon?: LucideIcon;
}

export interface SidebarDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: SidebarDialogItem[];
  title?: React.ReactNode;

  activeItemId?: string;
  defaultItemId?: string;
  onActiveItemChange?: (id: string) => void;
  footer?: React.ReactNode;
  /** Accessible title for the dialog. Falls back to title prop if string. */
  dialogTitle?: string;
  className?: string;
}

export function SidebarDialog({
  open,
  onOpenChange,
  items,
  title,
  activeItemId: controlledActiveId,
  defaultItemId,
  onActiveItemChange,
  footer,
  dialogTitle,
  className,
}: SidebarDialogProps) {
  const [internalActive, setInternalActive] = React.useState(
    defaultItemId ?? items[0]?.id,
  );
  const { t } = useLingui();

  const activeId = controlledActiveId ?? internalActive;

  function setActiveId(id: string) {
    if (onActiveItemChange) {
      onActiveItemChange(id);
    } else {
      setInternalActive(id);
    }
  }

  const activeItem = items.find((item) => item.id === activeId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-black/35"
        className={cn(
          "isolate h-[780px] max-h-[calc(100vh-8px)] z-800 w-[1100px] max-w-[calc(100vw-8px)] overflow-hidden rounded-[24px] border-0 bg-white p-0 shadow-2xl sm:max-w-[calc(100vw-8px)] ",
          className,
        )}
      >
        <DialogTitle className="sr-only">
          {dialogTitle ?? (typeof title === "string" ? title : t`Panel`)}
        </DialogTitle>
        <div className="grid h-full max-h-full overflow-hidden rounded-[inherit] items-stretch grid-cols-[220px_minmax(0,1fr)] bg-white">
          <aside className="flex min-h-0 flex-col bg-white border-r border-sidebar-border px-[14px] pb-[18px] pt-[26px]">
            {title && (
              <div className="mb-[22px] px-3 text-[14px] font-bold leading-none text-[#111]">
                {title}
              </div>
            )}

            <nav className="space-y-[2px]" aria-label="Sidebar sections">
              {items.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    className={cn(
                      "flex h-[31px] w-full items-center gap-[7px] rounded-[14px] px-[10px] text-left text-[14px] font-semibold leading-none text-[#666] transition-colors",
                      isActive
                        ? "bg-neutral-200/80 text-[#111]"
                        : "hover:bg-[#eaeaea] hover:text-[#333]",
                    )}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {footer && <div className="mt-auto">{footer}</div>}
          </aside>

          <main className="relative h-full bg-background overflow-y-scroll px-[56px] pb-10 pt-[64px]">
            {activeItem?.content}
          </main>
        </div>
      </DialogContent>
    </Dialog>
  );
}
