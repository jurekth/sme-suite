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
import { usePagePersistence, type SaveStatus } from "../hooks/usePagePersistence";
import { useMutation } from "@tanstack/react-query";
import { orpc, queryClient } from "@/utils/orpc";
import { toast } from "sonner";
import { env } from "@sme-suite/env/web";
import { useState } from "react";
import { useContentLocale } from "../lib/content-locale-context";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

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
            className="h-8 w-10 rounded-md text-muted-foreground hover:text-foreground bg-neutral-100"
            onClick={() => undo()}
            disabled={!canUndo}
          >
            <Undo2 className="h-3.5 w-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Undo</TooltipContent>
      </Tooltip>

      <div className="px-2 h-8 rounded-md flex items-center">
        <h3 className="font-medium tracking-tight">{page?.name}</h3>
      </div>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-10 rounded-md text-muted-foreground hover:text-foreground bg-neutral-100 px-6"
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
  const { data: page } = usePage();
  const { data: project } = useProject();
  const { isSaving, saveStatus } = usePagePersistence();
  const [copied, setCopied] = useState(false);
  const { currentLocale, defaultLocale, locales, setCurrentLocale } = useContentLocale();
  const previewTo = page.slug
    ? '/project/$projectId/preview/$slug'
    : '/project/$projectId/preview';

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
      <SaveStatusIndicator status={saveStatus} />

      <Select value={currentLocale} onValueChange={(value) => setCurrentLocale(value)}>
        <SelectTrigger size="sm" className="w-[100px]">
          <SelectValue placeholder={currentLocale} />
        </SelectTrigger>
        <SelectContent align="start">
          {locales.map((locale) => (
            <SelectItem key={locale} value={locale}>
              <div className="flex items-center gap-2">
                <span className="uppercase">{locale}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button asChild variant="outline" size="sm" className="h-8 gap-2">
            {page.slug ? (
              <Link
                to={previewTo}
                params={{ projectId: project.id, slug: page.slug }}
                target="_blank"
              >
                <Eye className="h-4 w-4" />
                <span className="hidden sm:inline">Preview</span>
              </Link>
            ) : (
              <Link
                to={previewTo}
                params={{ projectId: project.id }}
                target="_blank"
              >
                <Eye className="h-4 w-4" />
                <span className="hidden sm:inline">Preview</span>
              </Link>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Open preview</TooltipContent>
      </Tooltip>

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
