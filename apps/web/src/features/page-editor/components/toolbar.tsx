import { useTemporalStore } from "../lib/store";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import {
  Redo2,
  Undo2,
  Loader2,
  Check,
  AlertCircle,
  ExternalLink,
  Globe,
  GlobeLock,
  Rocket,
} from "lucide-react";
import { usePage } from "@/hooks/use-page";
import { useProject } from "@/hooks/use-project";
import { Link, useParams } from "@tanstack/react-router";
import type { SaveStatus } from "../hooks/usePagePersistence";
import { useMutation } from "@tanstack/react-query";
import { orpc, queryClient } from "@/utils/orpc";
import { toast } from "sonner";
import { env } from "@sme-suite/env/web";

interface ToolbarProps {
  saveStatus: SaveStatus;
}

export const Toolbar = ({ saveStatus }: ToolbarProps) => {
  const { data: page } = usePage();
  const { data: project, refetch: refetchProject } = useProject();
  const { projectId } = useParams({
    from: "/_authenticated/project/$projectId/page/$pageId",
  });

  // Undo/Redo from temporal store - use separate selectors to avoid object recreation
  const undo = useTemporalStore((state) => state.undo);
  const redo = useTemporalStore((state) => state.redo);
  const canUndo = useTemporalStore((state) => state.pastStates.length > 0);
  const canRedo = useTemporalStore((state) => state.futureStates.length > 0);

  const publishProject = useMutation(
    orpc.project.publish.mutationOptions({
      onSuccess: (data) => {
        toast.success(data.isPublished ? "Site published!" : "Site unpublished");
        refetchProject();
        queryClient.invalidateQueries({ queryKey: ['project'] });
      },
      onError: (error) => toast.error(error.message)
    })
  );

  const isPublished = project?.isPublished ?? false;
  const hasSubdomain = !!project?.subdomain;
  const publicDomain = env.VITE_PUBLIC_DOMAIN;
  const siteUrl = project?.subdomain ? `http://${project.subdomain}.${publicDomain}` : null;

  const handlePublishToggle = () => {
    publishProject.mutate({
      id: projectId,
      publish: !isPublished,
    });
  };

  return (
    <div className="flex items-center gap-1">
      {/* Undo/Redo Group */}
      <div className="flex items-center gap-0.5 bg-muted/50 rounded-lg p-0.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-background"
              onClick={() => undo()}
              disabled={!canUndo}
            >
              <Undo2 className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Undo</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-background"
              onClick={() => redo()}
              disabled={!canRedo}
            >
              <Redo2 className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Redo</TooltipContent>
        </Tooltip>
      </div>

      <Separator orientation="vertical" className="h-4 mx-2" />

      {/* Page Title */}
      <span className="text-sm font-medium truncate max-w-[200px]">
        {page?.name}
      </span>

      <Separator orientation="vertical" className="h-4 mx-2" />

      {/* Preview Link */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1.5 text-muted-foreground hover:text-foreground"
            asChild
          >
            <Link
              to="/project/$projectId/preview/$slug"
              params={{ projectId, slug: page?.slug ?? "" }}
              target="_blank"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="text-xs">Preview</span>
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Open preview in new tab</TooltipContent>
      </Tooltip>

      <Separator orientation="vertical" className="h-4 mx-2" />

      {/* Save Status */}
      <SaveStatusIndicator status={saveStatus} />

      <Separator orientation="vertical" className="h-4 mx-2" />

      {/* Publish Status Badge */}
      <PublishStatusBadge
        isPublished={isPublished}
        siteUrl={siteUrl}
      />

      {/* Publish/Unpublish Button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={isPublished ? "outline" : "default"}
            size="sm"
            className="h-7 gap-1.5"
            onClick={handlePublishToggle}
            disabled={publishProject.isPending || (!hasSubdomain && !isPublished)}
          >
            {publishProject.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : isPublished ? (
              <GlobeLock className="h-3.5 w-3.5" />
            ) : (
              <Rocket className="h-3.5 w-3.5" />
            )}
            <span className="text-xs">{isPublished ? "Unpublish" : "Publish"}</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          {!hasSubdomain && !isPublished
            ? "Set up a subdomain in Settings first"
            : isPublished
              ? "Make site private"
              : "Make site public"}
        </TooltipContent>
      </Tooltip>
    </div>
  );
};

function SaveStatusIndicator({ status }: { status: SaveStatus }) {
  switch (status) {
    case "saving":
      return (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground px-2 py-1 rounded-md bg-muted/50">
          <Loader2 className="h-3 w-3 animate-spin" />
          <span>Saving...</span>
        </div>
      );
    case "saved":
      return (
        <div className="flex items-center gap-1.5 text-xs text-green-600 px-2 py-1 rounded-md bg-green-500/10">
          <Check className="h-3 w-3" />
          <span>Saved</span>
        </div>
      );
    case "error":
      return (
        <div className="flex items-center gap-1.5 text-xs text-destructive px-2 py-1 rounded-md bg-destructive/10">
          <AlertCircle className="h-3 w-3" />
          <span>Error</span>
        </div>
      );
    case "idle":
    default:
      return (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground px-2 py-1">
          <span className="flex h-1.5 w-1.5 rounded-full bg-green-500" />
          <span>Saved</span>
        </div>
      );
  }
}

function PublishStatusBadge({
  isPublished,
  siteUrl
}: {
  isPublished: boolean;
  siteUrl: string | null;
}) {
  if (isPublished) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-1.5">
            <Badge variant="default" className="h-6 gap-1 bg-green-600 hover:bg-green-700">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-300 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-200"></span>
              </span>
              <span className="text-xs">Live</span>
            </Badge>
            {siteUrl && (
              <a
                href={siteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-0.5"
              >
                <Globe className="h-3 w-3" />
              </a>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          {siteUrl ? `Live at ${siteUrl}` : "Site is published"}
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant="secondary" className="h-6 gap-1">
          <GlobeLock className="h-3 w-3" />
          <span className="text-xs">Private</span>
        </Badge>
      </TooltipTrigger>
      <TooltipContent side="bottom">Site is not published yet</TooltipContent>
    </Tooltip>
  );
}
