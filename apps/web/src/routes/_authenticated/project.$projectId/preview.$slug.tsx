import { createFileRoute, redirect } from '@tanstack/react-router'
import { getCachedSession } from '@/lib/session-cache'
import { ServerPagePreview } from '@/features/page-editor/components/server-page-preview'

export const Route = createFileRoute('/_authenticated/project/$projectId/preview/$slug')({
  component: RouteComponent,
  beforeLoad: async ({ context }) => {
    const session = await getCachedSession(context.queryClient)
    if (!session) {
      throw redirect({ to: "/login" })
    }
  }
})

function RouteComponent() {
  const { projectId, slug } = Route.useParams()

  return (
    <ServerPagePreview projectId={projectId} slug={slug} />
  )
}
