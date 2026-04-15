import { useEffect, useState, type ReactNode } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Check, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { orpc } from "@/utils/orpc"

export const PRO_PRODUCT_ID = "a719e591-0acb-45fc-aea6-5318facfda71"

interface UpgradeDialogTriggerState {
  disabled: boolean
  isLoading: boolean
  isSubscribed: boolean
  onClick: () => void
}

interface UpgradeDialogProps {
  featureName?: string
  hideWhenSubscribed?: boolean
  onSubscribedClick?: () => void
  children: (state: UpgradeDialogTriggerState) => ReactNode
}

export function UpgradeDialog({
  featureName = "this Pro feature",
  hideWhenSubscribed = false,
  onSubscribedClick,
  children,
}: UpgradeDialogProps) {
  const queryClient = useQueryClient()
  const [isOpen, setIsOpen] = useState(false)
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null)

  const { data: subscription, isLoading } = useQuery(
    orpc.subscription.getActive.queryOptions()
  )

  const checkout = useMutation(
    orpc.subscription.getCheckoutUrl.mutationOptions({
      onSuccess: (data) => {
        if (data?.url) {
          setCheckoutUrl(data.url)
        }
      },
    })
  )

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.event === "success") {
        setCheckoutUrl(null)
        setIsOpen(false)
        queryClient.invalidateQueries({ queryKey: [orpc.subscription.getActive.key()] })
      } else if (event.data?.event === "close") {
        setCheckoutUrl(null)
      }
    }

    window.addEventListener("message", handleMessage)

    return () => window.removeEventListener("message", handleMessage)
  }, [queryClient])

  const isSubscribed = !!subscription

  if (hideWhenSubscribed && isSubscribed) {
    return null
  }

  function handleTriggerClick() {
    if (isSubscribed) {
      onSubscribedClick?.()
      return
    }

    setIsOpen(true)
  }

  return (
    <>
      {children({
        disabled: isLoading,
        isLoading,
        isSubscribed,
        onClick: handleTriggerClick,
      })}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="w-[460px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border-0 p-0 shadow-2xl">
          <div className="px-6 pb-6 pt-7">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>

            <DialogTitle className="text-2xl font-bold tracking-tight">
              Upgrade to Pro
            </DialogTitle>
            <DialogDescription className="mt-2 text-base leading-6">
              {featureName} is available on Pro. Upgrade to unlock premium tools for growing your business online.
            </DialogDescription>

            <div className="mt-6 rounded-xl border bg-muted/30 p-4">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold">$15</span>
                <span className="text-sm font-medium text-muted-foreground">/mo</span>
              </div>

              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  Unlimited websites
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  Custom domains
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  Basic analytics
                </li>
              </ul>
            </div>

            <div className="mt-6 flex gap-3">
              <Button
                className="flex-1"
                onClick={() => checkout.mutate({ productId: PRO_PRODUCT_ID })}
                disabled={checkout.isPending}
              >
                {checkout.isPending ? "Loading..." : "Upgrade to Pro"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Not now
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!checkoutUrl} onOpenChange={(open) => !open && setCheckoutUrl(null)}>
        <DialogContent className="h-[80vh] w-[95vw] overflow-hidden border-border/40 p-0 shadow-2xl sm:max-w-[1100px]">
          <DialogTitle className="sr-only">Checkout</DialogTitle>
          <DialogDescription className="sr-only">Complete your purchase</DialogDescription>

          {checkoutUrl && (
            <iframe
              src={checkoutUrl}
              className="h-full w-full border-none bg-background"
              allow="payment"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
