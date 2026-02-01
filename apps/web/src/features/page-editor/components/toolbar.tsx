import { useTemporalStore } from "../lib/store";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import {
  Redo2,
  Undo2,
  Loader2,
  Check,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { usePage } from "@/hooks/use-page";
import { Link, useParams } from "@tanstack/react-router";
import type { SaveStatus } from "../hooks/usePagePersistence";

interface ToolbarProps {
  saveStatus: SaveStatus;
}

export const Toolbar = ({ saveStatus }: ToolbarProps) => {
  const { data: page } = usePage();
  const { projectId } = useParams({
    from: "/_authenticated/project/$projectId/page/$pageId",
  });

  // Undo/Redo from temporal store - use separate selectors to avoid object recreation
  const undo = useTemporalStore((state) => state.undo);
  const redo = useTemporalStore((state) => state.redo);
  const canUndo = useTemporalStore((state) => state.pastStates.length > 0);
  const canRedo = useTemporalStore((state) => state.futureStates.length > 0);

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
