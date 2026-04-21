import { createFileRoute, redirect } from '@tanstack/react-router'
import { PublicPageRenderer } from '@/features/page-editor/components/public-renderer'
import { orpc } from '@/utils/orpc'
import { useQuery, useMutation } from '@tanstack/react-query'
import Loader from '@/components/loader'
import { useEffect } from 'react'
import { getCachedSession } from '@/lib/session-cache'
import { getProjectContentLocales, parsePageContent } from '@/features/page-editor/lib/localized-page-content'
import { DEFAULT_BRANDING, mergeBrandingWithDefaults } from '@sme-suite/editor-content'
import type { Branding } from '@sme-suite/editor-content'

export const Route = createFileRoute('/_authenticated/project/$projectId/preview/')({
  component: RouteComponent,
  beforeLoad: async ({ context }) => {
    const session = await getCachedSession(context.queryClient)
    if (!session) {
      throw redirect({ to: "/login" })
    }
  }
})

function RouteComponent() {
  const { projectId } = Route.useParams()
  const slug = ''

  const { data: project, isLoading: isProjectLoading } = useQuery(orpc.project.getOne.queryOptions({
    input: { id: projectId }
  }))

  const { data: page, isLoading: isPageLoading } = useQuery(orpc.page.getBySlug.queryOptions({
    input: { projectId, slug }
  }))

  const trackEvent = useMutation(orpc.analytics.trackEvent.mutationOptions())

  useEffect(() => {
    // Analytics tracking
    if (!projectId) return;

    let sessionId = sessionStorage.getItem('analytics_session_id')
    if (!sessionId) {
      sessionId = crypto.randomUUID()
      sessionStorage.setItem('analytics_session_id', sessionId)
    }

    trackEvent.mutate({
      projectId,
      sessionId,
      eventType: 'pageview',
      url: window.location.href,
      referrer: document.referrer,
      userAgent: navigator.userAgent,
      deviceType: window.innerWidth < 768 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop',
    })
  }, [projectId, slug])

  if (isProjectLoading || isPageLoading) {
    return <div className="h-screen flex items-center justify-center"><Loader message="Loading page..." /></div>
  }

  if (!project || !page) {
    return <div className="h-screen flex items-center justify-center text-red-500">Page not found</div>
  }

  const content = parsePageContent(page.content)
  const { defaultLocale } = getProjectContentLocales(project.settings)
  const pageNodes = content?.page.nodes || {}
  const pageRootOrder = content?.page.rootOrder || []

  const branding: Branding = project.settings?.branding
    ? mergeBrandingWithDefaults(project.settings.branding as Record<string, unknown>)
    : DEFAULT_BRANDING

  return (
    <PublicPageRenderer 
        projectId={projectId}
        locale={defaultLocale}
        fallbackLocale={defaultLocale}
        content={{
            rootOrder: pageRootOrder,
            nodes: pageNodes
        }}
        branding={branding}
    />
  )
}
