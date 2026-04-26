import { useState } from "react";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import {
  Check,
  AlertCircle,
  Copy,
  Eye,
  FileText,
  Loader2,
  Monitor,
  PanelBottom,
  PanelTop,
  Redo2,
  Rocket,
  Smartphone,
  Sparkles,
  Tablet,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useProject } from "@/hooks/use-project";
import { orpc, queryClient } from "@/utils/orpc";
import { useBuilderStore, useTemporalStore } from "../lib/store";
import type { Branding, BuilderNode } from "../lib/types";
import type { EditorDocumentScope, SaveStatus } from "../hooks/use-editor-document-persistence";

type ViewportMode = "desktop" | "tablet" | "mobile";

interface MiddleToolbarProps {
  viewportMode: ViewportMode;
  onViewportChange: (viewportMode: ViewportMode) => void;
  documentScope: EditorDocumentScope;
  onDocumentScopeChange: (scope: EditorDocumentScope) => void;
}

const viewportOptions: Array<{
  icon: typeof Monitor;
  label: string;
  value: ViewportMode;
}> = [
    { icon: Monitor, label: "Desktop", value: "desktop" },
    { icon: Tablet, label: "Tablet", value: "tablet" },
    { icon: Smartphone, label: "Mobile", value: "mobile" },
  ];

const documentScopeOptions: Array<{
  icon: typeof FileText;
  label: string;
  value: EditorDocumentScope;
}> = [
    { icon: PanelTop, label: "Header", value: "header" },
    { icon: FileText, label: "Page", value: "page" },
    { icon: PanelBottom, label: "Footer", value: "footer" },
  ];

export const MiddleToolbar = ({
  viewportMode,
  onViewportChange,
  documentScope,
  onDocumentScopeChange,
}: MiddleToolbarProps) => {
  const { projectId, pageId } = useParams({
    from: "/_authenticated/project/$projectId/page/$pageId",
  });
  const undo = useTemporalStore((state) => state.undo);
  const redo = useTemporalStore((state) => state.redo);
  const canUndo = useTemporalStore((state) => state.pastStates.length > 0);
  const canRedo = useTemporalStore((state) => state.futureStates.length > 0);
  const { data: page } = useSuspenseQuery(
    orpc.page.getOne.queryOptions({ input: { projectId, id: pageId } }),
  );
  const selectedViewportOption =
    viewportOptions.find((option) => option.value === viewportMode) ??
    viewportOptions[0];
  const SelectedViewportIcon = selectedViewportOption.icon;

  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 items-center rounded-md bg-neutral-100 p-0.5">
        {documentScopeOptions.map(({ icon: Icon, label, value }) => (
          <Tooltip key={value}>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className={
                  documentScope === value
                    ? "h-7 gap-1.5 rounded bg-background px-2 text-xs shadow-sm"
                    : "h-7 gap-1.5 rounded px-2 text-xs text-muted-foreground hover:text-foreground"
                }
                onClick={() => onDocumentScopeChange(value)}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{label}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Edit {label.toLowerCase()}</TooltipContent>
          </Tooltip>
        ))}
      </div>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-10 rounded-md bg-neutral-100 text-muted-foreground hover:text-foreground"
            onClick={() => undo()}
            disabled={!canUndo}
          >
            <Undo2 className="h-3.5 w-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Undo</TooltipContent>
      </Tooltip>

      <div className="flex h-8 items-center rounded-md px-2">
        <h3 className="font-medium tracking-tight">{page?.name}</h3>
      </div>

      <Select
        value={viewportMode}
        onValueChange={(value) => {
          onViewportChange(value as ViewportMode);
        }}
      >
        <SelectTrigger
          size="sm"
          className="h-8 min-w-[132px] gap-1.5 rounded-md border-0 bg-neutral-100 text-xs font-medium text-foreground shadow-none"
          aria-label="Viewport preview mode"
        >
          <SelectedViewportIcon className="h-3.5 w-3.5 text-muted-foreground" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {viewportOptions.map(({ icon: Icon, label, value }) => (
            <SelectItem
              key={value}
              value={value}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-10 rounded-md bg-neutral-100 text-muted-foreground hover:text-foreground"
            onClick={() => redo()}
            disabled={!canRedo}
          >
            <Redo2 className="h-3.5 w-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Redo</TooltipContent>
      </Tooltip>
    </div>
  );
};

interface SaveStatusIndicatorProps {
  status: SaveStatus;
  isSaving: boolean;
  onSave: () => void;
}

const saveStatusContent: Record<SaveStatus, { label: string; tooltip: string }> = {
  idle: {
    label: "Saved",
    tooltip: "All changes are saved",
  },
  unsaved: {
    label: "Unsaved",
    tooltip: "Changes are stored locally and will be saved shortly",
  },
  saving: {
    label: "Saving",
    tooltip: "Saving changes",
  },
  saved: {
    label: "Saved",
    tooltip: "All changes are saved",
  },
  error: {
    label: "Save failed",
    tooltip: "Click to retry saving",
  },
};

const SaveStatusIndicator = ({
  status,
  isSaving,
  onSave,
}: SaveStatusIndicatorProps) => {
  const content = saveStatusContent[status];
  const canSave = status === "unsaved" || status === "error";
  const saving = isSaving || status === "saving";
  const Icon = status === "error" ? AlertCircle : saving ? Loader2 : Check;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 gap-2 rounded-md px-2 text-xs text-muted-foreground"
          disabled={!canSave || saving}
          onClick={onSave}
        >
          <Icon className={saving ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
          <span className="hidden sm:inline">{content.label}</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{content.tooltip}</TooltipContent>
    </Tooltip>
  );
};

interface RightToolbarProps {
  saveStatus: SaveStatus;
  isSaving: boolean;
  onSave: () => void;
  documentScope: EditorDocumentScope;
}

export const RightToolbar = ({
  saveStatus,
  isSaving,
  onSave,
  documentScope,
}: RightToolbarProps) => {
  const { projectId, pageId } = useParams({
    from: "/_authenticated/project/$projectId/page/$pageId",
  });
  const rootOrder = useBuilderStore((state) => state.page.rootOrder);
  const nodes = useBuilderStore((state) => state.page.nodes);
  const setPage = useBuilderStore((state) => state.setPage);
  const setBranding = useBuilderStore((state) => state.setBranding);
  const { data: page } = useSuspenseQuery(
    orpc.page.getOne.queryOptions({ input: { projectId, id: pageId } }),
  );
  const { data: project } = useProject();
  const [copied, setCopied] = useState(false);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [generationPrompt, setGenerationPrompt] = useState("");

  const previewTo = page.slug
    ? "/project/$projectId/preview/$slug"
    : "/project/$projectId/preview";

  const generateMutation = useMutation({
    mutationFn: async (prompt: string) =>
      orpc.page.generate.call({
        id: page.id,
        projectId: project.id,
        prompt,
      }),
    onSuccess: (result) => {
      setPage(
        result.generatedPage.nodes as Record<string, BuilderNode>,
        result.generatedPage.rootOrder,
      );
      if (result.generatedBranding && Object.keys(result.generatedBranding).length > 0) {
        setBranding(result.generatedBranding as Partial<Branding>);
      }
      queryClient.setQueryData(
        orpc.page.getOne.key({
          input: { projectId: project.id, id: page.id },
        }),
        result.page,
      );
      setGenerationPrompt("");
      setIsGenerateOpen(false);
      toast.success("Page generated with AI");
    },
    onError: (error) => {
      toast.error(`Generation failed: ${error.message}`);
    },
  });

  const handleCopyState = async () => {
    const content = documentScope === "page"
      ? {
        page: {
          rootOrder,
          nodes,
        },
      }
      : {
        rootOrder,
        nodes,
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

  const handleGenerate = () => {
    const prompt = generationPrompt.trim();
    if (prompt.length < 20) {
      toast.error("Add a more specific brief");
      return;
    }

    generateMutation.mutate(prompt);
  };

  return (
    <div className="flex items-center gap-2">
      <SaveStatusIndicator
        status={saveStatus}
        isSaving={isSaving}
        onSave={onSave}
      />

      {documentScope === "page" ? (
        <Dialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="secondary" className="h-8 gap-2"
                onClick={() => setIsGenerateOpen(true)}
              >
                <Sparkles className="h-4 w-4" />
                <span className="hidden sm:inline">Generate</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Generate this page with AI</TooltipContent>
          </Tooltip>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>Generate Page</DialogTitle>
              <DialogDescription>
                Describe the business, offer, audience, and tone. This replaces the
                current page layout with AI-generated sections.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-2">
              <Label htmlFor="page-generation-prompt">Business Brief</Label>
              <Textarea
                id="page-generation-prompt"
                value={generationPrompt}
                onChange={(event) => setGenerationPrompt(event.target.value)}
                className="min-h-40"
                placeholder="Build a homepage for a family-owned dental clinic in Berlin. Emphasize same-week appointments, gentle care, Invisalign, and strong patient reviews. Tone should feel calm, modern, and trustworthy."
              />
            </div>

            <DialogFooter>
              <Button
                variant="secondary"
                onClick={() => setIsGenerateOpen(false)}
                disabled={generateMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={handleGenerate}
                disabled={generateMutation.isPending || generationPrompt.trim().length < 20}
              >
                {generateMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Page
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}


      <Button asChild variant="secondary" className="h-8 gap-2">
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
          <Link to={previewTo} params={{ projectId: project.id }} target="_blank">
            <Eye className="h-4 w-4" />
            <span className="hidden sm:inline">Preview</span>
          </Link>
        )}
      </Button>



      <Button
        variant="secondary"
        className="h-8 gap-2"
        onClick={handleCopyState}
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        <span className="hidden sm:inline">Copy State</span>
      </Button>

      <Button variant="blue" size="sm" className="h-8 gap-2">
        <Rocket className="h-3 w-3" /> <span>Publish</span>
      </Button>


    </div>
  );
};
