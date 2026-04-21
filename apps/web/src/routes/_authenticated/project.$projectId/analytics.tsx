import { createFileRoute } from '@tanstack/react-router'
import { SiteWrapper } from '@/components/site-wrapper'
import { AnalyticsScreen } from '@/features/analytics/components/analytics-screen'

export const Route = createFileRoute(
    '/_authenticated/project/$projectId/analytics',
)({
    component: RouteComponent,
})

function RouteComponent() {
    return <SiteWrapper title="Analytics"><AnalyticsScreen /></SiteWrapper >
}
