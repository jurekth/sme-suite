import { createFileRoute } from '@tanstack/react-router'
import { SiteWrapper } from '@/components/site-wrapper'
import { AnalyticsScreen } from '@/features/analytics/components/analytics-screen'
import { useLingui } from '@lingui/react/macro'

export const Route = createFileRoute(
    '/_authenticated/project/$projectId/analytics',
)({
    component: RouteComponent,
})

function RouteComponent() {
    const { t } = useLingui()
    return <SiteWrapper title={t`Analytics`}><AnalyticsScreen /></SiteWrapper >
}
