"use client";

import { useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export interface PopupAction {
  label: string;
  onClick: () => void;
  variant?: "default" | "secondary" | "outline" | "ghost" | "destructive" | "blue" | "purple";
}

export interface PopupProps {
  open: boolean;
  onClose: () => void;
  /**
   * Content rendered at the top of the popup.
   * Wrap this in your own gradient or styled container if desired.
   */
  topContent?: React.ReactNode;
  title: string;
  description?: string;
  primaryAction?: PopupAction;
  secondaryAction?: PopupAction;
  className?: string;
  /**
   * Optional className for the top section wrapper.
   */
  topClassName?: string;
}

export function Popup({
  open,
  onClose,
  topContent,
  title,
  description,
  primaryAction,
  secondaryAction,
  className,
  topClassName,
}: PopupProps) {
  const handlePrimary = useCallback(() => {
    primaryAction?.onClick?.();
  }, [primaryAction]);

  const handleSecondary = useCallback(() => {
    secondaryAction?.onClick?.();
    onClose();
  }, [secondaryAction, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96, transition: { duration: 0.2 } }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          className={cn(
            "fixed bottom-6 right-6 z-[9998] w-full max-w-[360px] overflow-hidden rounded-[2rem] bg-white shadow-2xl ring-1 ring-black/5",
            className,
          )}
        >
          {/* Top area */}
          {topContent && (
            <div
              className={cn(
                "relative overflow-hidden rounded-t-[2rem] p-6 pb-8 text-center",
                topClassName,
              )}
            >
              <button
                type="button"
                onClick={onClose}
                className="absolute top-3 right-3 inline-flex size-7 items-center justify-center rounded-full bg-white/60 text-slate-600 backdrop-blur-md transition-colors hover:bg-white/90 hover:text-slate-900"
                aria-label="Close"
              >
                <XIcon className="size-3.5" />
              </button>

              <div className="relative z-10 flex flex-col items-center gap-2">
                {topContent}
              </div>
            </div>
          )}

          {!topContent && (
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 z-10 inline-flex size-7 items-center justify-center rounded-full bg-black/5 text-slate-600 transition-colors hover:bg-black/10 hover:text-slate-900"
              aria-label="Close"
            >
              <XIcon className="size-3.5" />
            </button>
          )}

          {/* Bottom content area */}
          <div className="flex flex-col gap-3 p-5 pt-4">
            <h3 className="text-base font-semibold leading-snug text-slate-900">
              {title}
            </h3>
            {description && (
              <p className="text-sm leading-relaxed text-slate-500">
                {description}
              </p>
            )}

            {/* Actions */}
            <div className="mt-1 flex items-center gap-3">
              {secondaryAction && (
                <Button
                  type="button"
                  variant={secondaryAction.variant ?? "outline"}
                  onClick={handleSecondary}
                  className="flex-1 rounded-full"
                >
                  {secondaryAction.label}
                </Button>
              )}
              {primaryAction && (
                <Button
                  type="button"
                  variant={primaryAction.variant ?? "default"}
                  onClick={handlePrimary}
                  className="flex-1 rounded-full"
                >
                  {primaryAction.label}
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
