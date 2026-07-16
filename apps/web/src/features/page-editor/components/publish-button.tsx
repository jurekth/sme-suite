import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ChevronDown, Rocket } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { orpc, queryClient } from "@/utils/orpc";
import { useProject } from "@/hooks/use-project";
import { env } from "@sme-suite/env/web";
import type { ProjectId } from "@sme-suite/domain";
import { Plural, Trans, useLingui } from "@lingui/react/macro";

function formatRelativeTime(date: Date): string {
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export function PublishButton({ projectId }: { projectId: ProjectId }) {
  const { t } = useLingui();
  const { data: project } = useProject(projectId);
  const { data: domainData } = useQuery(
    orpc.project.getDomain.queryOptions({ input: { projectId } }),
  );
  const { data: publishState } = useQuery(
    orpc.project.publishState.queryOptions({ input: { projectId } }),
  );

  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [confirmUnpublish, setConfirmUnpublish] = useState(false);

  const activeCustomDomain =
    domainData?.domain?.status === "active" ? domainData.domain.hostname : null;
  const liveHost =
    activeCustomDomain ??
    (project?.subdomain ? `${project.subdomain}.${env.VITE_PUBLIC_DOMAIN}` : null);

  const hasChanges = publishState?.hasChanges ?? false;
  const changeCount = publishState?.changeCount ?? 0;
  const isPublished = publishState?.isPublished ?? project?.isPublished ?? false;
  const publishedAt = publishState?.publishedAt ? new Date(publishState.publishedAt) : null;

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: orpc.project.publishState.key({ input: { projectId } }),
    });
    queryClient.invalidateQueries({
      queryKey: orpc.project.getOne.key({ input: { id: projectId } }),
    });
  };

  const publishMutation = useMutation({
    mutationFn: () => orpc.project.publish.call({ id: projectId, publish: true }),
    onSuccess: () => {
      invalidate();
      toast.success(t`Changes published`);
    },
    onError: (error) => toast.error(t`Publish failed: ${error.message}`),
  });

  const unpublishMutation = useMutation({
    mutationFn: () => orpc.project.publish.call({ id: projectId, publish: false }),
    onSuccess: () => {
      invalidate();
      setConfirmUnpublish(false);
      toast.success(t`Site unpublished`);
    },
    onError: (error) => toast.error(t`Unpublish failed: ${error.message}`),
  });

  const discardMutation = useMutation({
    mutationFn: () => orpc.project.discardDraft.call({ projectId }),
    onSuccess: () => {
      // Reload so the editor re-reads the published content into its store.
      toast.success(t`Draft changes discarded`);
      window.location.reload();
    },
    onError: (error) => toast.error(t`Discard failed: ${error.message}`),
  });

  const publishing = publishMutation.isPending;

  return (
    <>
      <div className="flex items-center">
        <Button
          variant="blue"
          size="sm"
          className="h-8 gap-2 rounded-r-none pr-2.5"
          disabled={publishing || (!hasChanges && isPublished)}
          onClick={() => publishMutation.mutate()}
        >
          {hasChanges && (
            <span className="size-1.5 rounded-full bg-white/90" aria-hidden />
          )}
          <Rocket className="h-3 w-3" />
          <span>{publishing ? t`Publishing…` : t`Publish`}</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="blue"
              size="sm"
              className="h-8 rounded-l-none border-l border-white/20 px-1.5"
              aria-label={t`Publish options`}
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <div className="px-2 py-1.5">
              <p className="flex items-center gap-1.5 text-sm font-medium">
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    hasChanges ? "bg-blue-500" : "bg-neutral-300",
                  )}
                  aria-hidden
                />
                {hasChanges
                  ? (
                    <Plural
                      value={changeCount}
                      one="# change to publish"
                      other="# changes to publish"
                    />
                  )
                  : <Trans>Up to date</Trans>}
              </p>
              <p className="mt-0.5 text-xs text-neutral-500">
                {isPublished
                  ? publishedAt
                    ? t`Last published ${formatRelativeTime(publishedAt)}`
                    : <Trans>Published</Trans>
                  : <Trans>Not published yet</Trans>}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => publishMutation.mutate()}
              disabled={publishing || (!hasChanges && isPublished)}
            >
              <Trans>Publish changes</Trans>
            </DropdownMenuItem>
            {isPublished && liveHost && (
              <DropdownMenuItem
                onClick={() => window.open(`https://${liveHost}`, "_blank", "noreferrer")}
              >
                <Trans>View live site</Trans>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              onClick={() => setConfirmDiscard(true)}
              disabled={!hasChanges}
            >
              <Trans>Discard draft changes</Trans>
            </DropdownMenuItem>
            {isPublished && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setConfirmUnpublish(true)}
                >
                  <Trans>Unpublish site</Trans>
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle><Trans>Discard draft changes?</Trans></DialogTitle>
            <DialogDescription>
              <Plural
                value={changeCount}
                one="This reverts the editor to the currently published version. Your # unpublished change will be lost. This cannot be undone."
                other="This reverts the editor to the currently published version. Your # unpublished changes will be lost. This cannot be undone."
              />
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirmDiscard(false)}>
              <Trans>Cancel</Trans>
            </Button>
            <Button
              variant="destructive"
              disabled={discardMutation.isPending}
              onClick={() => discardMutation.mutate()}
            >
              <Trans>Discard changes</Trans>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmUnpublish} onOpenChange={setConfirmUnpublish}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle><Trans>Unpublish site?</Trans></DialogTitle>
            <DialogDescription>
              <Trans>
                Your site will no longer be reachable at its public address until you
                publish again. Draft changes are kept.
              </Trans>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirmUnpublish(false)}>
              <Trans>Cancel</Trans>
            </Button>
            <Button
              variant="destructive"
              disabled={unpublishMutation.isPending}
              onClick={() => unpublishMutation.mutate()}
            >
              <Trans>Unpublish</Trans>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
