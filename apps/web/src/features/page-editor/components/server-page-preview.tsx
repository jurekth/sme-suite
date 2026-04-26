import { useEffect } from "react";

import { useMutation, useQuery } from "@tanstack/react-query";

import Loader from "@/components/loader";
import { orpc } from "@/utils/orpc";
import { DEFAULT_BRANDING, mergeBrandingWithDefaults, type Branding } from "@sme-suite/editor-content";
import type { ProjectId } from "@sme-suite/domain";

import { parsePageContent } from "../lib/page-content";
import { PublicPageRenderer } from "./public-page-renderer";

interface ServerPagePreviewProps {
  projectId: ProjectId | string;
  slug: string;
}

export function ServerPagePreview({ projectId, slug }: ServerPagePreviewProps) {
  const { data: project, isLoading: isProjectLoading } = useQuery(
    orpc.project.getOne.queryOptions({
      input: { id: projectId as ProjectId },
    }),
  );

  const { data: page, isLoading: isPageLoading } = useQuery(
    orpc.page.getBySlug.queryOptions({
      input: { projectId: projectId as ProjectId, slug },
      staleTime: 0,
    }),
  );

  const trackEvent = useMutation(orpc.analytics.trackEvent.mutationOptions());

  useEffect(() => {
    if (!projectId) return;

    let sessionId = sessionStorage.getItem("analytics_session_id");
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      sessionStorage.setItem("analytics_session_id", sessionId);
    }

    trackEvent.mutate({
      projectId: projectId as ProjectId,
      sessionId,
      eventType: "pageview",
      url: window.location.href,
      referrer: document.referrer,
      userAgent: navigator.userAgent,
      deviceType: window.innerWidth < 768 ? "mobile" : window.innerWidth < 1024 ? "tablet" : "desktop",
    });
  }, [projectId, slug]);

  if (isProjectLoading || isPageLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader message="Loading page..." />
      </div>
    );
  }

  if (!project || !page) {
    return (
      <div className="flex h-screen items-center justify-center text-red-500">
        Page not found
      </div>
    );
  }

  const content = parsePageContent(page.content);
  const branding: Branding = project.settings?.branding
    ? mergeBrandingWithDefaults(project.settings.branding as Record<string, unknown>)
    : DEFAULT_BRANDING;

  if (!content?.page || content.page.rootOrder.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        No saved page content yet.
      </main>
    );
  }

  return (
    <PublicPageRenderer
      projectId={projectId}
      rootOrder={content.page.rootOrder}
      nodes={content.page.nodes}
      branding={branding}
    />
  );
}
