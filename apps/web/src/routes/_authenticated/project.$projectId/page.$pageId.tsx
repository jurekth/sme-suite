import { createFileRoute } from '@tanstack/react-router'
import { SiteWrapper } from '@/components/site-wrapper'
import { PageEditorRoute } from '@/features/page-editor/components/page-editor-route'
import { orpc } from '@/utils/orpc'
import Loader from '@/components/loader'

export const Route = createFileRoute('/_authenticated/project/$projectId/page/$pageId')({
    component: RouteComponent,
    loader: async ({ context: { queryClient }, params }) => {
      // ensureQueryData returns the actual data once fetched
      return queryClient.ensureQueryData(
        orpc.page.getOne.queryOptions({ input: { id: params.pageId } })
      )
    },    
    pendingComponent: Loader
})

function RouteComponent() {
    return <PageEditorRoute/>
}


/*function RouteComponent() {
  const { projectId, pageId } = Route.useParams()
  // Ensure pageId is parsed as number since it comes from URL

  const { data: page, isLoading, error } = useQuery(orpc.page.getOne.queryOptions({
    input: {         
        id: pageId
    }
  }))

  const updatePage = useMutation(orpc.page.update.mutationOptions({
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: orpc.page.getOne.key({ input: { id: pageId } }) })
        toast.success("Page saved successfully")
    },
    onError: (err) => {
        toast.error(err.message)
    }
  }))

  if (isLoading) return <div className="h-full flex items-center justify-center"><Loader className="animate-spin" /></div>
  if (error || !page) return <div className="p-8 text-center text-red-500">Error loading page</div>

  const handleSave = () => {
    // Placeholder for saving content
    updatePage.mutate({
        id: pageId,
        projectId,
        content: { placeholder: "Editor Content" } // TODO: Replace with actual editor state
    })
  }

  return (
    <div className="flex flex-col h-screen">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
             <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" asChild>
                    <Link to="/project/$projectId/pages" params={{ projectId }}>
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <h1 className="text-base font-medium">{page.name} <span className="text-muted-foreground font-normal text-sm">/ Editor</span></h1>
             </div>
             <div className="ml-auto flex items-center gap-2">
                <Button size="sm" onClick={handleSave} disabled={updatePage.isPending}>
                    <Save className="mr-2 h-4 w-4" />
                    {updatePage.isPending ? "Saving..." : "Save Changes"}
                </Button>
             </div>
        </header>

        
    </div>
  )
}*/
