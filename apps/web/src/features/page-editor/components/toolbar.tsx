import { useBuilderStore, useTemporalStore } from "../lib/store";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { useContentLocale } from "../lib/content-locale-context";

interface ToolbarProps {
  saveStatus: SaveStatus;
}

export const MiddleToolbar = ({ }) => {
  const undo = useTemporalStore((state) => state.undo);
  const redo = useTemporalStore((state) => state.redo);
  const canUndo = useTemporalStore((state) => state.pastStates.length > 0);
  const canRedo = useTemporalStore((state) => state.futureStates.length > 0);

  const { data: page } = usePage();
  const { data: project, refetch: refetchProject } = useProject();

  return <div className="flex">
    <div className="flex items-center gap-2">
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

      <h3>{page?.name}</h3>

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
}

export const RightToolbar = ({ }) => {
  const rootOrder = useBuilderStore((state) => state.page.rootOrder);
  const nodes = useBuilderStore((state) => state.page.nodes);
  const branding = useBuilderStore((state) => state.branding);
  const [copied, setCopied] = useState(false);
  const { currentLocale, defaultLocale, locales, setCurrentLocale } = useContentLocale();

  const handleCopyState = async () => {
    const content = {
      page: {
        rootOrder,
        nodes,
      },
      branding,
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(content, null, 2));
      setCopied(true);
      toast.success("State copied");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Copy failed");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Select value={currentLocale} onValueChange={setCurrentLocale}>
        <SelectTrigger className="h-8 w-[140px] gap-2">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <SelectValue placeholder="Language" />
        </SelectTrigger>
        <SelectContent>
          {locales.map((locale) => (
            <SelectItem key={locale} value={locale}>
              <div className="flex items-center gap-2">
                <span className="uppercase">{locale}</span>
                {locale === defaultLocale ? (
                  <span className="text-xs text-muted-foreground">Default</span>
                ) : null}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-2"
            onClick={handleCopyState}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span className="hidden sm:inline">Copy State</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Copy editor state</TooltipContent>
      </Tooltip>
    </div>
  )
}

export const Toolbar = ({ saveStatus }: ToolbarProps) => {

  const { projectId } = useParams({
    from: "/_authenticated/project/$projectId/page/$pageId",
  });

  // Undo/Redo from temporal store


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

      </div>

      {/* Center: Save Status (minimal) */}
      <div className="flex items-center">
        <SaveStatusIndicator status={saveStatus} />
      </div>

      {/* Right: Preview & Publish */}
      <div className="flex items-center gap-2">
        {/* Combined Preview/Status Button */}


        <Separator orientation="vertical" className="h-4" />


        <Button
          variant={isPublished ? "outline" : "default"}
          size="sm"
          className="h-8 gap-1.5 px-3"
          onClick={handlePublishToggle}
          disabled={publishProject.isPending}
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

      </div>
    </div>
  );
};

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
