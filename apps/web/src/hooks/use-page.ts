import type { PageId, ProjectId } from "@sme-suite/domain";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";

import { queryClient, orpc } from "@/utils/orpc";
import { useResolvedProjectId } from "@/hooks/use-project";

export function useOptionalPageId(pageId?: PageId | string): PageId | undefined {
    const params = useParams({ strict: false });

    return (pageId ?? params.pageId) as PageId | undefined;
}

function resolvePageId(pageId?: PageId | string): PageId {
    const resolvedPageId = useOptionalPageId(pageId);

    if (!resolvedPageId) {
        throw new Error("A pageId is required");
    }

    return resolvedPageId;
}

type UsePageOptions = {
    projectId?: ProjectId | string;
    pageId?: PageId | string;
};

export function usePage(options: UsePageOptions = {}) {
    const projectId = useResolvedProjectId(options.projectId);
    const pageId = resolvePageId(options.pageId);

    const query = useSuspenseQuery(
        orpc.page.getOne.queryOptions({ input: { projectId, id: pageId } }),
    );

    return {
        projectId,
        pageId,
        ...query,
    };
}

export function useProjectPages(projectId?: ProjectId | string) {
    const resolvedProjectId = useResolvedProjectId(projectId);

    const query = useQuery(
        orpc.page.getAll.queryOptions({ input: { projectId: resolvedProjectId } }),
    );

    return {
        projectId: resolvedProjectId,
        ...query,
    };
}

export function invalidatePage(projectId: string, pageId: string) {
    queryClient.invalidateQueries({
        queryKey: orpc.page.getOne.key({ input: { projectId, id: pageId } }),
    });
}
