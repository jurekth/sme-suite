import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Popup } from '@/components/ui/popup'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { OnboardingFlow } from '@/features/onboarding/components/onboarding-flow'
import { getCachedSession } from '@/lib/session-cache'
import Loader from '@/components/loader'
import { UpgradeDialog } from '@/features/billing/components/upgrade-dialog'
import { fetchCurrentSubscription } from '@/features/billing/lib/subscription-state'

export const Route = createFileRoute('/_authenticated')({
  component: RouteComponent,
  beforeLoad: async ({ context }) => {
    const session = await getCachedSession(context.queryClient)
    if (!session) {
      throw redirect({ to: "/login" })
    }
  }
})

function RouteComponent() {
  const { orpc } = Route.useRouteContext();
  const projects = useQuery(orpc.project.getAll.queryOptions());
  const { data: subscription } = useQuery({
    queryKey: ["stripe", "subscription"],
    queryFn: fetchCurrentSubscription,
  })
  const [popupOpen, setPopupOpen] = useState(false)

  const isSubscribed = !!subscription

  useEffect(() => {
    if (isSubscribed) return
    const timer = setTimeout(() => setPopupOpen(true), 300)
    return () => clearTimeout(timer)
  }, [isSubscribed])

  if (projects.isPending) {
    return <Loader />
  }

  if (!projects.data || projects.data.length === 0) {
    return <OnboardingFlow />
  }

  return (
    <>
      {/*<UpgradeDialog featureName="Pro plan">
        {({ onClick }) => (
          <Popup
            open={popupOpen}
            onClose={() => setPopupOpen(false)}
            topClassName="bg-gradient-to-br from-[#e0f2fe] via-[#dbeafe] to-[#a5b4fc]"
            topContent={
              <>
                <div className="text-3xl font-bold text-[#4f46e5]">Pro</div>
                <p className="text-xs font-medium text-[#4338ca]/80">
                  Unlock everything you need to grow
                </p>
              </>
            }
            title="SME Suite Pro is live!"
            description="Unlimited websites, custom domains, advanced analytics, SEO tools, and priority support. Upgrade now and get 30% off your first year."
            secondaryAction={{
              label: "Close",
              onClick: () => setPopupOpen(false),
            }}
            primaryAction={{
              label: "Get Pro deal",
              variant: "blue",
              onClick: () => {
                setPopupOpen(false)
                onClick()
              },
            }}
          />
        )}
      </UpgradeDialog> */}
      <Outlet />
    </>
  )
}
