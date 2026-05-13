import { SiteWrapper } from "@/components/site-wrapper";
import { AssistantScreen } from "@/features/assistant/components/assistant-screen";
import type { ProjectId } from "@sme-suite/domain";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/project/$projectId/assistant")({
  component: RouteComponent,
});

function RouteComponent() {
  const { projectId } = Route.useParams();

  return (
    <SiteWrapper title="Assistant" scroll={false}>
      <AssistantScreen projectId={projectId as ProjectId} />
    </SiteWrapper>
  );
}
