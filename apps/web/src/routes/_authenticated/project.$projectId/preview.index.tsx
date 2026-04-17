import { createFileRoute, redirect } from '@tanstack/react-router'
import { PublicPageRenderer } from '@/features/page-editor/components/PublicRenderer'
import { orpc } from '@/utils/orpc'
import { useQuery, useMutation } from '@tanstack/react-query'
import Loader from '@/components/loader'
import { useEffect } from 'react'
import { getCachedSession } from '@/lib/session-cache'
import { getProjectContentLocales, parsePageContent } from '@/features/page-editor/lib/localized-page-content'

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

  // Resolve branding: 1. Page override (if any) 2. Project settings 3. Default
  const projectBranding = (project.settings as any)?.branding;
  const contentBranding = content?.branding;
  
  const branding = contentBranding || projectBranding || {
      colors: {
          primary: '#3b82f6',
          secondary: '#64748b',
          accent: '#f59e0b',
          background: '#ffffff',
          foreground: '#0f172a'
      },
      typography: {
          headingFont: 'Inter',
          bodyFont: 'Inter',
          baseSize: 16
      },
      borderRadius: '0.5rem',
      spacing: {
          containerPadding: '2rem',
          sectionGap: '4rem'
      }
  }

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
