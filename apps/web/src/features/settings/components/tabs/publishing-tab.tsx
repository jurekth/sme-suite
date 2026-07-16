import { useMutation, useQuery } from "@tanstack/react-query";
import { Trans, useLingui } from "@lingui/react/macro";
import { ExternalLink, Globe, Loader2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { env } from "@sme-suite/env/web";
import { orpc, queryClient } from "@/utils/orpc";

import { getCustomerSiteUrl } from "../../lib/project-domain";
import type { SettingsTabProps } from "../../lib/types";

export function PublishingTab({ projectId, project, refetchProject }: SettingsTabProps) {
  const { t } = useLingui();
  const publicDomain = env.VITE_PUBLIC_DOMAIN;
  const isPublished = project.isPublished;
  const { data: customDomainData } = useQuery(
    orpc.project.getDomain.queryOptions({ input: { projectId } }),
  );
  const activeCustomDomain = customDomainData?.domain?.status === "active"
    ? customDomainData.domain.hostname
    : null;
  const siteUrl = getCustomerSiteUrl({
    activeCustomDomain,
    publicDomain,
    subdomain: project.subdomain,
  });

  const publishProject = useMutation(
    orpc.project.publish.mutationOptions({
      onSuccess: (data) => {
        toast.success(data.isPublished ? t`Site published successfully!` : t`Site unpublished`);
        refetchProject();
        queryClient.invalidateQueries({ queryKey: ["project"] });
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  function handlePublish() {
    publishProject.mutate({ id: projectId, publish: true });
  }

  function handleUnpublish() {
    publishProject.mutate({ id: projectId, publish: false });
  }

  return (
    <div className="max-w-[628px]">
      <h1 className="mb-[28px] text-[26px] font-bold leading-none text-[#111]"><Trans>Publishing</Trans></h1>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trans>Site Status</Trans>
            <Badge variant={isPublished ? "default" : "secondary"}>
              {isPublished ? <Trans>Published</Trans> : <Trans>Private</Trans>}
            </Badge>
          </CardTitle>
          <CardDescription>
            {isPublished
              ? <Trans>Your site is live and accessible to the public.</Trans>
              : <Trans>Your site is private. Only you can see it.</Trans>}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isPublished && siteUrl && (
            <div className="flex items-center gap-2 rounded-lg bg-muted p-3">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <a
                href={siteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-primary hover:underline"
              >
                {siteUrl}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
          {!siteUrl && (
            <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-3">
              <p className="text-sm text-yellow-600 dark:text-yellow-500">
                <Trans>Set up a platform subdomain or active custom domain before publishing your site.</Trans>
              </p>
            </div>
          )}
          {project.publishedAt && isPublished && (
            <p className="text-sm text-muted-foreground">
              <Trans>Published on{" "}
                {new Date(project.publishedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Trans>
            </p>
          )}
        </CardContent>
        <CardFooter className="flex gap-2">
          {isPublished ? (
            <Button type="button" variant="destructive" onClick={handleUnpublish} disabled={publishProject.isPending}>
              {publishProject.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <Trans>Unpublish Site</Trans>
            </Button>
          ) : (
            <Button type="button" onClick={handlePublish} disabled={publishProject.isPending || !siteUrl}>
              {publishProject.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <Trans>Publish Site</Trans>
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
