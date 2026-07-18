import { Trans } from "@lingui/react/macro"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { OnboardingFlow } from "@/features/onboarding"
import { X } from "lucide-react"

interface AddProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddProjectDialog({ open, onOpenChange }: AddProjectDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="inset-0 left-0 top-0 h-svh w-screen max-w-none translate-x-0 translate-y-0 gap-0 overflow-y-auto rounded-none bg-white p-0 sm:max-w-none"
      >
        <DialogTitle className="sr-only">
          <Trans>Create a new project</Trans>
        </DialogTitle>
        <DialogDescription className="sr-only">
          <Trans>Set up a new business website.</Trans>
        </DialogDescription>
        <DialogClose className="fixed right-5 top-5 z-10 flex size-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
          <X className="size-4" aria-hidden="true" />
          <span className="sr-only"><Trans>Close</Trans></span>
        </DialogClose>
        {open && (
          <OnboardingFlow
            onComplete={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
