import type { BlogPostId, ProjectId } from "@sme-suite/domain";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";

import { orpc } from "@/utils/orpc";
import { useResolvedProjectId } from "@/hooks/use-project";

export function useOptionalBlogPostId(postId?: BlogPostId | string): BlogPostId | undefined {
    const params = useParams({ strict: false });

    return (postId ?? params.postId) as BlogPostId | undefined;
}

function resolveBlogPostId(postId?: BlogPostId | string): BlogPostId {
    const resolvedPostId = useOptionalBlogPostId(postId);

    if (!resolvedPostId) {
        throw new Error("A postId is required");
    }

    return resolvedPostId;
}

type UseBlogPostOptions = {
    projectId?: ProjectId | string;
    postId?: BlogPostId | string;
};

export function useBlogPost(options: UseBlogPostOptions = {}) {
    const projectId = useResolvedProjectId(options.projectId);
    const postId = resolveBlogPostId(options.postId);

    const query = useQuery(
        orpc.blog.getOne.queryOptions({ input: { projectId, id: postId } }),
    );

    return {
        projectId,
        postId,
        ...query,
    };
}

export function useProjectBlogPosts(projectId?: ProjectId | string) {
    const resolvedProjectId = useResolvedProjectId(projectId);

    const query = useQuery(
        orpc.blog.getAll.queryOptions({ input: { projectId: resolvedProjectId } }),
    );

    return {
        projectId: resolvedProjectId,
        ...query,
    };
}
