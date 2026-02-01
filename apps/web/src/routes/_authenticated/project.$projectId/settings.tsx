import { createFileRoute } from '@tanstack/react-router'
import { ProjectSettings } from '@/features/settings/project-settings'
import { SiteWrapper } from '@/components/site-wrapper'

export const Route = createFileRoute(
  '/_authenticated/project/$projectId/settings',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return <SiteWrapper title='Settings'>
    <ProjectSettings></ProjectSettings>
  </SiteWrapper>
}
