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
  const openSettings = useSettingsStore((state) => state.openSettings)

  useEffect(() => {
    openSettings(projectId)
    navigate({ to: '/project/$projectId', params: { projectId }, replace: true })
  }, [navigate, openSettings, projectId])

  return null
}
