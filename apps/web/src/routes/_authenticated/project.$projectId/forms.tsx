import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";

import { FormsListPage } from "@/features/forms/components/forms-management";

export const Route = createFileRoute("/_authenticated/project/$projectId/forms")({
  component: RouteComponent,
});

function RouteComponent() {
  const { projectId } = Route.useParams();
  const location = useLocation();
  const formsPath = `/project/${projectId}/forms`;

  if (location.pathname !== formsPath && location.pathname !== `${formsPath}/`) {
    return <Outlet />;
  }

  return <FormsListPage projectId={projectId} />;
}
