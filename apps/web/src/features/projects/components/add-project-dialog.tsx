import { Trans } from "@lingui/react/macro"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { OnboardingFlow } from "@/features/onboarding"

interface AddProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddProjectDialog({ open, onOpenChange }: AddProjectDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] gap-0 overflow-y-auto bg-background p-0 sm:max-w-5xl">
        <DialogTitle className="sr-only">
          <Trans>Create a new project</Trans>
        </DialogTitle>
        <DialogDescription className="sr-only">
          <Trans>Set up a new business website.</Trans>
        </DialogDescription>
        {open && (
          <OnboardingFlow
            mode="dialog"
            onCancel={() => onOpenChange(false)}
            onComplete={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
