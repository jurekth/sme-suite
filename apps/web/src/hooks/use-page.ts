import { orpc, queryClient } from "@/utils/orpc"
import { useSuspenseQuery } from "@tanstack/react-query"
import { useParams } from "@tanstack/react-router"

export function usePage() {
    // strict typing: ensures this hook only works inside the project route
    const { pageId } = useParams({ from: '/_authenticated/project/$projectId/page/$pageId' })
  
    return useSuspenseQuery(
      orpc.page.getOne.queryOptions({ input: { id: pageId } })
    )
}

export function invalidatePage() {
    queryClient.invalidateQueries({ queryKey: ['todos'] })
}

