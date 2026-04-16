import { createFileRoute } from "@tanstack/react-router";

import { BlogOverview } from "@/features/blog";

export const Route = createFileRoute("/_authenticated/project/$projectId/blog/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { projectId } = Route.useParams();

  return <BlogOverview projectId={projectId} />;
}
