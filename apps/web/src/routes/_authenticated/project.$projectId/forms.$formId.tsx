import { createFileRoute } from "@tanstack/react-router";

import { FormDetailPage } from "@/features/forms/components/forms-management";

export const Route = createFileRoute("/_authenticated/project/$projectId/forms/$formId")({
  component: RouteComponent,
});

function RouteComponent() {
  const { projectId, formId } = Route.useParams();

  return <FormDetailPage projectId={projectId} formId={formId} />;
}
