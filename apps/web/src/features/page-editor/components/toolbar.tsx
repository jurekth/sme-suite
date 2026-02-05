import { useTemporalStore } from "../lib/store";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Redo2,
  Undo2,
  Loader2,
  Check,
  AlertCircle,
  ExternalLink,
  Globe,
  Rocket,
  ChevronDown,
  Layout,
  Eye,
  Copy,
  CheckCircle2,
  Circle,
  Monitor,
} from "lucide-react";
import { usePage } from "@/hooks/use-page";
import { useProject } from "@/hooks/use-project";
import { Link, useParams } from "@tanstack/react-router";
import type { SaveStatus } from "../hooks/usePagePersistence";
import { useMutation } from "@tanstack/react-query";
import { orpc, queryClient } from "@/utils/orpc";
import { toast } from "sonner";
import { env } from "@sme-suite/env/web";
import { useState } from "react";

interface ToolbarProps {
  saveStatus: SaveStatus;
}

export const Toolbar = ({ saveStatus }: ToolbarProps) => {
  const { data: page } = usePage();
  const { data: project, refetch: refetchProject } = useProject();
  const { projectId } = useParams({
    from: "/_authenticated/project/$projectId/page/$pageId",
  });

  // Undo/Redo from temporal store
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
    <div className="flex items-center justify-between w-full px-2">
      {/* Left: Page Info & Navigation */}
      <div className="flex items-center gap-2">
        {/* Page Selector */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 px-2 font-medium text-sm hover:bg-muted"
            >
              <Layout className="h-4 w-4 text-muted-foreground" />
              <span className="truncate max-w-[120px] hidden sm:inline">
                {page?.name || "Untitled"}
              </span>
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Switch page</TooltipContent>
        </Tooltip>

        <Separator orientation="vertical" className="h-4" />

        {/* Undo/Redo */}
        <div className="flex items-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-md text-muted-foreground hover:text-foreground"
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
                className="h-7 w-7 rounded-md text-muted-foreground hover:text-foreground"
                onClick={() => redo()}
                disabled={!canRedo}
              >
                <Redo2 className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Redo</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Center: Save Status (minimal) */}
      <div className="flex items-center">
        <SaveStatusIndicator status={saveStatus} />
      </div>

      {/* Right: Preview & Publish */}
      <div className="flex items-center gap-2">
        {/* Combined Preview/Status Button */}
        <PreviewPopover
          isPublished={isPublished}
          siteUrl={siteUrl}
          projectId={projectId}
          pageSlug={page?.slug}
        />

        <Separator orientation="vertical" className="h-4" />

        {/* Publish Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={isPublished ? "outline" : "default"}
              size="sm"
              className="h-8 gap-1.5 px-3"
              onClick={handlePublishToggle}
              disabled={publishProject.isPending || (!hasSubdomain && !isPublished)}
            >
              {publishProject.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isPublished ? (
                <>
                  <Globe className="h-4 w-4" />
                  <span className="hidden sm:inline">Unpublish</span>
                </>
              ) : (
                <>
                  <Rocket className="h-4 w-4" />
                  <span className="hidden sm:inline">Publish</span>
                </>
              )}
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
    </div>
  );
};

// Combined Preview Popover Component
function PreviewPopover({
  isPublished,
  siteUrl,
  projectId,
  pageSlug,
}: {
  isPublished: boolean;
  siteUrl: string | null;
  projectId: string;
  pageSlug?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (siteUrl) {
      navigator.clipboard.writeText(siteUrl);
      setCopied(true);
      toast.success("Link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={`h-8 gap-2 px-3 ${
            isPublished
              ? "text-green-600 hover:text-green-700 hover:bg-green-50"
              : "text-muted-foreground"
          }`}
        >
          {isPublished ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="hidden sm:inline font-medium">Live</span>
            </>
          ) : (
            <>
              <Circle className="h-2 w-2 fill-muted-foreground" />
              <span className="hidden sm:inline">Draft</span>
            </>
          )}
          <ChevronDown className="h-3 w-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="p-4 space-y-4">
          {/* Status Header */}
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                isPublished ? "bg-green-100" : "bg-muted"
              }`}
            >
              {isPublished ? (
                <Globe className="h-5 w-5 text-green-600" />
              ) : (
                <Eye className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">
                {isPublished ? "Site is live" : "Preview mode"}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {isPublished
                  ? siteUrl || "Published"
                  : "Changes are not visible to visitors"}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2">
            {/* Preview in Editor */}
            <Button
              variant="outline"
              className="w-full justify-start gap-2 h-9"
              asChild
            >
              <Link
                to="/project/$projectId/preview/$slug"
                params={{ projectId, slug: pageSlug ?? "" }}
                target="_blank"
              >
                <Monitor className="h-4 w-4" />
                <span>Preview page</span>
              </Link>
            </Button>

            {/* Visit Live Site */}
            {isPublished && siteUrl && (
              <Button
                variant="outline"
                className="w-full justify-start gap-2 h-9"
                asChild
              >
                <a
                  href={siteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Visit live site</span>
                </a>
              </Button>
            )}

            {/* Copy Link */}
            {isPublished && siteUrl && (
              <Button
                variant="ghost"
                className="w-full justify-start gap-2 h-9 text-muted-foreground"
                onClick={handleCopy}
              >
                {copied ? (
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{copied ? "Copied!" : "Copy link"}</span>
              </Button>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function SaveStatusIndicator({ status }: { status: SaveStatus }) {
  switch (status) {
    case "saving":
      return (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3 animate-spin" />
        </div>
      );
    case "saved":
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-1.5 text-xs text-green-600">
              <CheckCircle2 className="h-3 w-3" />
            </div>
          </TooltipTrigger>
          <TooltipContent side="bottom">Saved</TooltipContent>
        </Tooltip>
      );
    case "error":
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-1.5 text-xs text-destructive">
              <AlertCircle className="h-3 w-3" />
            </div>
          </TooltipTrigger>
          <TooltipContent side="bottom">Save failed</TooltipContent>
        </Tooltip>
      );
    case "idle":
    default:
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Check className="h-3 w-3" />
            </div>
          </TooltipTrigger>
          <TooltipContent side="bottom">Saved</TooltipContent>
        </Tooltip>
      );
  }
}
