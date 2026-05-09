import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CircleCheckIcon,
  InfoIcon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { subscribe, dismissToast, type Toast, type ToastType } from "./toast-store";
import { Button } from "../button";

const TOAST_HEIGHT = 64;
const TOAST_GAP = 8;
const COLLAPSED_OFFSET = 12;
const COLLAPSED_VISIBLE_COUNT = 4;
const COLLAPSED_SCALE_STEP = 0.045;
const COLLAPSED_OPACITY_STEP = 0.12;

const iconByType: Record<ToastType, ReactNode> = {
  default: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6 shrink-0 icon icon-tabler icons-tabler-filled icon-tabler-info-circle">
    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
    <path d="M12 2c5.523 0 10 4.477 10 10a10 10 0 0 1 -19.995 .324l-.005 -.324l.004 -.28c.148 -5.393 4.566 -9.72 9.996 -9.72zm0 9h-1l-.117 .007a1 1 0 0 0 0 1.986l.117 .007v3l.007 .117a1 1 0 0 0 .876 .876l.117 .007h1l.117 -.007a1 1 0 0 0 .876 -.876l.007 -.117l-.007 -.117a1 1 0 0 0 -.764 -.857l-.112 -.02l-.117 -.006v-3l-.007 -.117a1 1 0 0 0 -.876 -.876l-.117 -.007zm.01 -3l-.127 .007a1 1 0 0 0 0 1.986l.117 .007l.127 -.007a1 1 0 0 0 0 -1.986l-.117 -.007z" />
  </svg>,
  success: <CircleCheckIcon className="size-4 shrink-0" />,
  error: <OctagonXIcon className="size-4 shrink-0" />,
  info: <InfoIcon className="size-4 shrink-0" />,
  warning: <TriangleAlertIcon className="size-4 shrink-0" />,
};

let latestSnapshot: Toast[] = [];

const initSnapshot = () => {
  if (typeof window !== "undefined") {
    const unsub = subscribe((snapshot) => {
      latestSnapshot = snapshot;
    });
    return unsub;
  }
  return () => { };
};

// Initialize snapshot listener for useSyncExternalStore parity
const _unsub = initSnapshot();
// Keep listener alive for the lifetime of the module
void _unsub;

function ToastItem({
  toast,
  index,
  total,
  expanded,
}: {
  toast: Toast;
  index: number;
  total: number;
  expanded: boolean;
}) {
  const stackDepth = Math.min(index, COLLAPSED_VISIBLE_COUNT - 1);
  const collapsed = !expanded;
  const isInteractive = expanded || index === 0;
  const y = expanded
    ? -index * (TOAST_HEIGHT + TOAST_GAP)
    : -stackDepth * COLLAPSED_OFFSET;
  const scale = expanded ? 1 : 1 - stackDepth * COLLAPSED_SCALE_STEP;
  const opacity = expanded
    ? 1
    : index >= COLLAPSED_VISIBLE_COUNT
      ? 0
      : 1 - stackDepth * COLLAPSED_OPACITY_STEP;

  const handleAction = () => {
    toast.action?.onClick?.();
    dismissToast(toast.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity, y, scale }}
      exit={{ opacity: 0, y: 12, scale: 0.96, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      style={{
        zIndex: total - index,
        pointerEvents: isInteractive ? "auto" : "none",
      }}
      aria-hidden={collapsed && index >= COLLAPSED_VISIBLE_COUNT}
      className={cn(
        "absolute bottom-0 h-16 flex items-center w-full max-w-md gap-3 rounded-[1.5rem] bg-white px-4 py-3 shadow-[0_8px_46px_rgba(0,0,0,0.3)]",
      )}
    >
      <div className="flex shrink-0 items-center pl-1 justify-center text-neutral-400/70">
        {iconByType[toast.type]}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-base font-semibold text-foreground">{toast.title}</span>
        {/* {toast.description ? (
          <span className="text-sm text-muted-foreground">{toast.description}</span>
        ) : null} */}
      </div>

      <div className="flex h-full gap-2">
        {toast.action ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-full px-4"
            onClick={handleAction}
          >
            {toast.action.label}
          </Button>
        ) : null}
        <Button
          variant="secondary"
          size="sm"
          className="h-full px-5"
          onClick={() => dismissToast(toast.id)}
          aria-label="Dismiss"
        >
          Dismiss
        </Button>
      </div>
    </motion.div>
  );
}

export function Toaster() {
  const [expanded, setExpanded] = useState(false);
  const toasts = useSyncExternalStore(
    subscribe,
    () => latestSnapshot,
    () => [],
  );
  const stackedToasts = useMemo(() => toasts.slice().reverse(), [toasts]);
  const stackHeight = stackedToasts.length === 0
    ? 0
    : expanded
      ? stackedToasts.length * TOAST_HEIGHT + (stackedToasts.length - 1) * TOAST_GAP
      : TOAST_HEIGHT
        + (Math.min(stackedToasts.length, COLLAPSED_VISIBLE_COUNT) - 1)
        * COLLAPSED_OFFSET;

  return (
    <div
      className="fixed inset-x-0 bottom-6 z-[9999] flex justify-center px-4 pointer-events-none"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocusCapture={() => setExpanded(true)}
      onBlurCapture={(event) => {
        const nextFocus = event.relatedTarget;
        if (!(nextFocus instanceof Node) || !event.currentTarget.contains(nextFocus)) {
          setExpanded(false);
        }
      }}
    >
      <motion.div
        animate={{ height: stackHeight }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
        className="relative w-full max-w-md pointer-events-auto"
      >
        <AnimatePresence mode="popLayout">
          {stackedToasts.map((toast, index) => (
            <ToastItem
              key={toast.id}
              toast={toast}
              index={index}
              total={stackedToasts.length}
              expanded={expanded}
            />
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
