import { createFileRoute } from "@tanstack/react-router";
import { CrmScreen } from "@/features/crm/components/crm-screen";

export const Route = createFileRoute("/_authenticated/project/$projectId/crm")({
  component: RouteComponent,
});

function RouteComponent() {
  const { projectId } = Route.useParams();
  return <CrmScreen projectId={projectId} />;
}
