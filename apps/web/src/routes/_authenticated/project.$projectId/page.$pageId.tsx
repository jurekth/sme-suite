import { createFileRoute } from '@tanstack/react-router'
import { SiteWrapper } from '@/components/site-wrapper'
import { PageEditorRoute } from '@/features/page-editor/components/page-editor-route'
import { orpc } from '@/utils/orpc'
import Loader from '@/components/loader'

export const Route = createFileRoute('/_authenticated/project/$projectId/page/$pageId')({
    component: RouteComponent,
    loader: async ({ context: { queryClient }, params }) => {
      return queryClient.ensureQueryData(
        orpc.page.getOne.queryOptions({ input: { projectId: params.projectId, id: params.pageId } })
      )
    },    
    pendingComponent: Loader
})

function RouteComponent() {
    return <PageEditorRoute/>
}
