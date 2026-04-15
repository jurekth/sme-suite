import { useEffect, useState, type ReactNode } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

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
  featureName: _featureName = "this Pro feature",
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
        <DialogContent
          showCloseButton={false}
          className="h-[720px] max-h-[calc(100vh-14px)] w-[842px] max-w-[calc(100vw-14px)] overflow-hidden rounded-[24px] border-0 bg-white p-0 text-[#333] shadow-2xl sm:max-w-[calc(100vw-14px)]"
        >
          <DialogTitle className="sr-only">Upgrade to Launch</DialogTitle>
          <DialogDescription className="sr-only">
            Upgrade to unlock premium business website features.
          </DialogDescription>

          <div className="grid h-full grid-cols-[400px_minmax(0,1fr)] bg-white max-md:grid-cols-1">
            <section className="flex min-h-0 flex-col px-[49px] pb-[24px] pt-[56px] max-md:hidden">
              <svg
                aria-hidden="true"
                viewBox="0 0 92 33"
                className="mb-[27px] h-[31px] w-[92px] fill-none stroke-black stroke-[2.7]"
              >
                <path d="M13 11.5 5.5 9.5M13 11.5l7.8-4.5M13 11.5 10.5 24M13 11.5l3.5 12.5M13 11.5 14.5 4" />
                <path d="M46 11 38.5 8.5M46 11l7.6-4.8M46 11 42.8 24.5M46 11l4 13M46 11 46.8 3.2" />
                <path d="M75 15.5 68 14M75 15.5l6.7-3.2M75 15.5 72.2 25M75 15.5l5.5 8M75 15.5l2-7" />
              </svg>

              <h2 className="max-w-[280px] text-[25px] font-bold leading-[31px] tracking-[-0.01em] text-[#333]">
                Everything you need to build your business.
              </h2>

              <div className="mt-auto">
                <div className="mb-[16px] flex items-center gap-[7px] text-[14px] font-semibold text-[#696969]">
                  <div className="flex gap-[6px] text-[18px] leading-none text-[#00a96b]">
                    <span>★</span>
                    <span>★</span>
                    <span>★</span>
                    <span>★</span>
                    <span>★</span>
                  </div>
                  <span>4.8 Stars on Trustpilot</span>
                </div>
                <p className="text-[14px] font-semibold text-[#696969]">
                  Over 3m businesses built on Durable
                </p>
              </div>
            </section>

            <section className="min-h-0 overflow-y-auto bg-[#f7f7f7] px-[18px] py-[24px]">
              <div className="rounded-[14px] bg-white px-[31px] pb-[31px] pt-[20px]">
                <div className="flex items-start justify-between">
                  <h3 className="text-[21px] font-bold leading-[27px] text-[#333]">Launch</h3>
                  <div className="text-[21px] font-bold leading-[27px] text-[#333]">$22/m</div>
                </div>

                <div className="mt-[21px] flex items-center gap-[14px] text-[14px] font-bold">
                  <div className="flex h-[26px] w-[148px] items-center rounded-full bg-[#f1f1f1] p-[2px] text-[#565656]">
                    <button
                      type="button"
                      className="h-[22px] w-[68px] rounded-full bg-white text-center leading-[22px] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                    >
                      Yearly
                    </button>
                    <button
                      type="button"
                      className="h-[22px] w-[74px] rounded-full text-center leading-[22px]"
                    >
                      Monthly
                    </button>
                  </div>
                  <span className="text-[#333]">Save 15%</span>
                </div>

                <div className="mt-[24px] h-px bg-[#ededed]" />

                <ul className="mt-[25px] space-y-[16px]">
                  <li className="grid grid-cols-[18px_minmax(0,1fr)] gap-[15px]">
                    <span className="pt-[1px] text-[18px] leading-none text-[#333]">✓</span>
                    <div>
                      <div className="text-[15px] font-bold leading-[19px] text-[#333]">Optimized Website</div>
                      <p className="text-[15px] font-medium leading-[20px] text-[#6d6d6d]">
                        SEO, secure hosting, unlimited traffic, google analytics
                      </p>
                    </div>
                  </li>
                  <li className="grid grid-cols-[18px_minmax(0,1fr)] gap-[15px]">
                    <span className="pt-[1px] text-[18px] leading-none text-[#333]">✓</span>
                    <div>
                      <div className="text-[15px] font-bold leading-[19px] text-[#333]">Free custom domain</div>
                      <p className="text-[15px] font-medium leading-[20px] text-[#6d6d6d]">Up to $20 value</p>
                    </div>
                  </li>
                  <li className="grid grid-cols-[18px_minmax(0,1fr)] gap-[15px]">
                    <span className="pt-[1px] text-[18px] leading-none text-[#333]">✓</span>
                    <div>
                      <div className="text-[15px] font-bold leading-[19px] text-[#333]">Advanced GEO</div>
                      <p className="text-[15px] font-medium leading-[20px] text-[#6d6d6d]">
                        Get found on ChatGPT and AI search
                      </p>
                    </div>
                  </li>
                  <li className="grid grid-cols-[18px_minmax(0,1fr)] gap-[15px]">
                    <span className="pt-[1px] text-[18px] leading-none text-[#333]">✓</span>
                    <div>
                      <div className="text-[15px] font-bold leading-[19px] text-[#333]">Accept payments</div>
                      <p className="text-[15px] font-medium leading-[20px] text-[#6d6d6d]">Send unlimited invoices</p>
                    </div>
                  </li>
                  <li className="grid grid-cols-[18px_minmax(0,1fr)] gap-[15px]">
                    <span className="pt-[1px] text-[18px] leading-none text-[#333]">✓</span>
                    <div>
                      <div className="text-[15px] font-bold leading-[19px] text-[#333]">Bookings</div>
                      <p className="text-[15px] font-medium leading-[20px] text-[#6d6d6d]">
                        Get booked directly from your website
                      </p>
                    </div>
                  </li>
                  <li className="grid grid-cols-[18px_minmax(0,1fr)] gap-[15px]">
                    <span className="pt-[1px] text-[18px] leading-none text-[#333]">✓</span>
                    <div>
                      <div className="text-[15px] font-bold leading-[19px] text-[#333]">
                        AI images for ads, social posts and logos
                      </div>
                      <p className="text-[15px] font-medium leading-[20px] text-[#6d6d6d]">50 images per month</p>
                    </div>
                  </li>
                  <li className="grid grid-cols-[18px_minmax(0,1fr)] gap-[15px]">
                    <span className="pt-[1px] text-[18px] leading-none text-[#333]">✓</span>
                    <div className="text-[15px] font-bold leading-[19px] text-[#333]">
                      CRM, AI Partner, priority support and more
                    </div>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={() => checkout.mutate({ productId: PRO_PRODUCT_ID })}
                  disabled={checkout.isPending}
                  className="mt-[32px] h-[48px] w-full rounded-[11px] bg-[#654fdd] text-[17px] font-bold text-white shadow-[0_6px_14px_rgba(101,79,221,0.2)] transition-colors hover:bg-[#5945c8] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {checkout.isPending ? "Loading..." : "Upgrade"}
                </button>
              </div>
            </section>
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
