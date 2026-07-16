import { useEffect } from "react";

import { useMutation, useQuery } from "@tanstack/react-query";

import Loader from "@/components/loader";
import { orpc } from "@/utils/orpc";
import type { ProjectId } from "@sme-suite/domain";
import {
  DEFAULT_BRANDING,
  normalizeBranding,
  type Branding,
} from "@sme-suite/domain/branding";
import { Trans, useLingui } from "@lingui/react/macro";

import { parseBuilderDocument, parsePageContent } from "../lib/page-content";
import { PublicSiteRenderer } from "./public-page-renderer";

interface ServerPagePreviewProps {
  projectId: ProjectId | string;
  slug: string;
}

export function ServerPagePreview({ projectId, slug }: ServerPagePreviewProps) {
  const { t } = useLingui();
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

  const { data: siteLayout, isLoading: isSiteLayoutLoading } = useQuery(
    orpc.siteLayout.getAll.queryOptions({
      input: { projectId: projectId as ProjectId },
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

  if (isProjectLoading || isPageLoading || isSiteLayoutLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader message={t`Loading page...`} />
      </div>
    );
  }

  if (!project || !page) {
    return (
      <div className="flex h-screen items-center justify-center text-red-500">
        <Trans>Page not found</Trans>
      </div>
    );
  }

  const content = parsePageContent(page.content);
  const header = parseBuilderDocument(siteLayout?.header?.content);
  const footer = parseBuilderDocument(siteLayout?.footer?.content);
  const branding: Branding = project.settings?.branding
    ? normalizeBranding(project.settings.branding)
    : DEFAULT_BRANDING;

  if (!content?.page || content.page.rootOrder.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        <Trans>No saved page content yet.</Trans>
      </main>
    );
  }

  return (
    <PublicSiteRenderer
      projectId={projectId}
      page={content.page}
      header={header}
      footer={footer}
      branding={branding}
    />
  );
}
