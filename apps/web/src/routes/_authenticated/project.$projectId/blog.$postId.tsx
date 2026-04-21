import { createFileRoute } from "@tanstack/react-router";

import { BlogPostEditor } from "@/features/blog";
import { orpc } from "@/utils/orpc";
import Loader from "@/components/loader";

export const Route = createFileRoute("/_authenticated/project/$projectId/blog/$postId")({
  component: RouteComponent,
  loader: async ({ context: { queryClient }, params }) => {
    return queryClient.ensureQueryData(
      orpc.blog.getOne.queryOptions({
        input: { projectId: params.projectId, id: params.postId },
      }),
    );
  },
  pendingComponent: Loader,
});

function RouteComponent() {
  const { projectId, postId } = Route.useParams();

  return <BlogPostEditor projectId={projectId} postId={postId} />;
}
