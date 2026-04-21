import type { MediaId, ProjectId } from "@sme-suite/domain";
import { useQuery } from "@tanstack/react-query";

import { useOptionalProjectId, useResolvedProjectId } from "@/hooks/use-project";
import { orpc } from "@/utils/orpc";

type UseProjectMediaOptions = {
    projectId?: ProjectId | string;
    type?: "image" | "video" | "document" | "other";
    limit?: number;
    offset?: number;
};

type MediaUrlOptions = {
    width?: number;
    height?: number;
    resizeType?: "fit" | "fill" | "auto" | "force";
    gravity?: "sm" | "ce" | "no" | "so" | "ea" | "we" | "noea" | "nowe" | "soea" | "sowe";
    format?: "auto" | "webp" | "avif" | "jpeg" | "png";
    quality?: number;
};

type UseMediaUrlOptions = {
    projectId?: ProjectId | string;
    mediaId?: MediaId | string;
    options?: MediaUrlOptions;
    enabled?: boolean;
};

export function useProjectMedia({
    projectId,
    type,
    limit,
    offset,
}: UseProjectMediaOptions = {}) {
    const resolvedProjectId = useResolvedProjectId(projectId);

    const query = useQuery(
        orpc.media.getAll.queryOptions({
            input: {
                projectId: resolvedProjectId,
                type,
                limit,
                offset,
            },
        }),
    );

    return {
        projectId: resolvedProjectId,
        ...query,
    };
}

export function useMediaUrl({
    projectId,
    mediaId,
    options,
    enabled = true,
}: UseMediaUrlOptions) {
    const routeProjectId = useOptionalProjectId();
    const resolvedProjectId = (projectId ?? routeProjectId) as ProjectId | undefined;

    return useQuery({
        ...orpc.media.requestMediaUrl.queryOptions({
            input: {
                projectId: resolvedProjectId as ProjectId,
                id: mediaId as MediaId,
                options,
            },
        }),
        enabled: enabled && !!mediaId && !!resolvedProjectId,
        staleTime: 1000 * 60 * 60,
        gcTime: 1000 * 60 * 65,
    });
}
