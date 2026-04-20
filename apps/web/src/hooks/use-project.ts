import type { ProjectId } from "@sme-suite/domain";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";

import { orpc } from "@/utils/orpc";

export function useOptionalProjectId(): ProjectId | undefined {
    const { projectId } = useParams({ strict: false });

    return projectId as ProjectId | undefined;
}

export function useResolvedProjectId(projectId?: ProjectId | string): ProjectId {
    const routeProjectId = useOptionalProjectId();
    const resolvedProjectId = (projectId ?? routeProjectId) as ProjectId | undefined;

    if (!resolvedProjectId) {
        throw new Error("A projectId is required");
    }

    return resolvedProjectId;
}

export function useProject(projectId?: ProjectId | string) {
    const resolvedProjectId = useResolvedProjectId(projectId);
    const query = useSuspenseQuery(
        orpc.project.getOne.queryOptions({ input: { id: resolvedProjectId } }),
    );

    return {
        projectId: resolvedProjectId,
        ...query,
    };
}
