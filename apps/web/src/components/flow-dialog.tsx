import * as React from "react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trans, useLingui } from "@lingui/react/macro";

export interface FlowStep {
  /** Title shown for this step (only rendered when no top-level `title` prop is set). */
  title?: React.ReactNode;
  /** Description shown beneath the title for this step. */
  description?: React.ReactNode;
  /** The step content. Can be a form, plain markup, or anything else. */
  body: React.ReactNode;
  /**
   * Optional custom footer for this step.
   * When provided it replaces the default Back/Next/Finish/Cancel bar.
   * Useful when you want a form inside `body` to control navigation
   * via `useFlowDialog`.
   */
  footer?: React.ReactNode;
}

export interface FlowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  steps: FlowStep[];
  /** Overall dialog title. When set, step titles are not rendered. */
  title?: React.ReactNode;
  /** Called when the user presses "Finish" on the last step. */
  onFinish?: () => void;
  /** Called when the user presses "Cancel". */
  onCancel?: () => void;
  /**
   * Whether the user can close the dialog by clicking the overlay,
   * pressing Escape, or via the close button.
   * @default true
   */
  dismissible?: boolean;
  className?: string;
}

export interface FlowDialogContextValue {
  /** Zero-based current step index. */
  currentStep: number;
  /** Total number of steps. */
  totalSteps: number;
  /** Move to the next step (or finish on the last step). */
  goNext: () => void;
  /** Move to the previous step. */
  goBack: () => void;
  /** Jump to an arbitrary step index. */
  goTo: (step: number) => void;
  /** True when on the first step. */
  isFirst: boolean;
  /** True when on the last step. */
  isLast: boolean;
}

const FlowDialogContext = React.createContext<FlowDialogContextValue | null>(
  null,
);

export function useFlowDialog(): FlowDialogContextValue {
  const ctx = React.useContext(FlowDialogContext);
  if (!ctx) {
    throw new Error("useFlowDialog must be used inside <FlowDialog>");
  }
  return ctx;
}

export function FlowDialog({
  open,
  onOpenChange,
  steps,
  title,
  onFinish,
  onCancel,
  dismissible = true,
  className,
}: FlowDialogProps) {
  const [currentStep, setCurrentStep] = React.useState(0);
  const { t } = useLingui();

  React.useEffect(() => {
    if (open) {
      setCurrentStep(0);
    }
  }, [open]);

  const totalSteps = steps.length;
  const isFirst = currentStep === 0;
  const isLast = currentStep === totalSteps - 1;

  const goNext = React.useCallback(() => {
    if (isLast) {
      onFinish?.();
      if (dismissible) {
        onOpenChange(false);
      }
    } else {
      setCurrentStep((s) => Math.min(s + 1, totalSteps - 1));
    }
  }, [isLast, onFinish, dismissible, onOpenChange, totalSteps]);

  const goBack = React.useCallback(() => {
    setCurrentStep((s) => Math.max(s - 1, 0));
  }, []);

  const goTo = React.useCallback(
    (step: number) => {
      setCurrentStep(Math.max(0, Math.min(step, totalSteps - 1)));
    },
    [totalSteps],
  );

  const handleCancel = React.useCallback(() => {
    onCancel?.();
    if (dismissible) {
      onOpenChange(false);
    }
  }, [onCancel, dismissible, onOpenChange]);

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen && !dismissible) return;
      onOpenChange(nextOpen);
    },
    [dismissible, onOpenChange],
  );

  const step = steps[currentStep];

  const ctxValue = React.useMemo<FlowDialogContextValue>(
    () => ({
      currentStep,
      totalSteps,
      goNext,
      goBack,
      goTo,
      isFirst,
      isLast,
    }),
    [currentStep, totalSteps, goNext, goBack, goTo, isFirst, isLast],
  );

  const hasCustomFooter = step && "footer" in step;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={dismissible}
        className={cn("sm:max-w-lg", className)}
        onPointerDownOutside={(e) => {
          if (!dismissible) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (!dismissible) e.preventDefault();
        }}
      >
        <DialogHeader>
          {title ? (
            <DialogTitle>{title}</DialogTitle>
          ) : (
            step?.title && <DialogTitle>{step.title}</DialogTitle>
          )}
          {step?.description && (
            <DialogDescription>{step.description}</DialogDescription>
          )}
        </DialogHeader>

        <FlowDialogContext.Provider value={ctxValue}>
          <div className="py-2">{step?.body}</div>

          {hasCustomFooter ? (
            <div>{step.footer}</div>
          ) : (
            <div className="flex items-center justify-between pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleCancel}
                  disabled={!dismissible && !onCancel}
                >
                  <Trans>Cancel</Trans>
                </Button>

                <div className="flex items-center gap-2">
                  {!isFirst && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={goBack}
                    >
                      <Trans>Back</Trans>
                    </Button>
                  )}
                  <Button type="button" onClick={goNext}>
                    {isLast ? t`Finish` : t`Next`}
                  </Button>
                </div>
            </div>
          )}
        </FlowDialogContext.Provider>
      </DialogContent>
    </Dialog>
  );
}
