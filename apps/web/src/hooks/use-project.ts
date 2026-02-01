import { orpc } from "@/utils/orpc"
import type { ProjectId } from "@sme-suite/domain"
import { useSuspenseQuery } from "@tanstack/react-query"
import { useParams } from "@tanstack/react-router"

export function useProject() {
    // strict typing: ensures this hook only works inside the project route
    const { projectId } = useParams({ from: '/_authenticated/project/$projectId' })
  
    return useSuspenseQuery(
      orpc.project.getOne.queryOptions({ input: { id: projectId } })
    )
  }