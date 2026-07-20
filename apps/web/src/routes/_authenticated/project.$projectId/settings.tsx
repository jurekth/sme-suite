import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useSettingsStore } from '@/features/settings/lib/store'

export const Route = createFileRoute(
  '/_authenticated/project/$projectId/settings',
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { projectId } = Route.useParams()
  const navigate = useNavigate()
  const openProjectSettings = useSettingsStore((state) => state.openProjectSettings)

  useEffect(() => {
    openProjectSettings(projectId)
    navigate({ to: '/project/$projectId', params: { projectId }, replace: true })
  }, [navigate, openProjectSettings, projectId])

  return null
}
