import { useState } from "react";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import {
  Check,
  AlertCircle,
  Loader2,
  Monitor,
  Redo2,
  Smartphone,
  Sparkles,
  Tablet,
  Undo2,
} from "lucide-react";
import { toast } from "@/components/ui/toast";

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
import { PublishButton } from "./publish-button";
import { useBuilderStore, useTemporalStore } from "../lib/store";
import type { BuilderNode } from "../lib/types";
import type {
  EditorDocumentScope,
  SaveStatus,
} from "../hooks/use-editor-document-persistence";
import { Trans, useLingui } from "@lingui/react/macro";

type ViewportMode = "desktop" | "tablet" | "mobile";

interface MiddleToolbarProps {
  viewportMode: ViewportMode;
  onViewportChange: (viewportMode: ViewportMode) => void;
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

export const MiddleToolbar = ({
  viewportMode,
  onViewportChange,
}: MiddleToolbarProps) => {
  const { t } = useLingui();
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
    viewportOptions[0]!;
  const SelectedViewportIcon = selectedViewportOption.icon;
  const viewportLabelMap: Record<ViewportMode, string> = {
    desktop: t`Desktop`,
    tablet: t`Tablet`,
    mobile: t`Mobile`,
  };

  return (
    <div className="flex items-center gap-2">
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
        <TooltipContent side="bottom">{t`Undo`}</TooltipContent>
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
          aria-label={t`Viewport preview mode`}
        >
          <SelectedViewportIcon className="h-3.5 w-3.5 text-muted-foreground" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {viewportOptions.map(({ icon: Icon, value }) => (
            <SelectItem key={value} value={value}>
              <Icon className="h-3.5 w-3.5" />
              <span>{viewportLabelMap[value]}</span>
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
        <TooltipContent side="bottom">{t`Redo`}</TooltipContent>
      </Tooltip>
    </div>
  );
};

interface SaveStatusIndicatorProps {
  status: SaveStatus;
  isSaving: boolean;
  onSave: () => void;
}

const SaveStatusIndicator = ({
  status,
  isSaving,
  onSave,
}: SaveStatusIndicatorProps) => {
  const { t } = useLingui();
  const labelMap: Record<SaveStatus, string> = {
    idle: t`Saved`,
    unsaved: t`Unsaved`,
    saving: t`Saving`,
    saved: t`Saved`,
    error: t`Save failed`,
  };
  const tooltipMap: Record<SaveStatus, string> = {
    idle: t`All changes are saved`,
    unsaved: t`Changes are stored locally and will be saved shortly`,
    saving: t`Saving changes`,
    saved: t`All changes are saved`,
    error: t`Click to retry saving`,
  };
  const label = labelMap[status];
  const tooltip = tooltipMap[status];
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
          <Icon
            className={saving ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"}
          />
          <span className="hidden sm:inline">{label}</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{tooltip}</TooltipContent>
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
  const { t } = useLingui();
  const { projectId, pageId } = useParams({
    from: "/_authenticated/project/$projectId/page/$pageId",
  });
  const setPage = useBuilderStore((state) => state.setPage);
  const setBranding = useBuilderStore((state) => state.setBranding);
  const { data: page } = useSuspenseQuery(
    orpc.page.getOne.queryOptions({ input: { projectId, id: pageId } }),
  );
  const { data: project } = useProject();
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [generationPrompt, setGenerationPrompt] = useState("");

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
      if (
        result.generatedBranding &&
        Object.keys(result.generatedBranding).length > 0
      ) {
        setBranding(result.generatedBranding);
      }
      queryClient.setQueryData(
        orpc.page.getOne.key({
          input: { projectId: project.id, id: page.id },
        }),
        result.page,
      );
      if (result.generatedHeader ?? result.generatedFooter) {
        queryClient.invalidateQueries({
          queryKey: orpc.siteLayout.getAll.key({
            input: { projectId: project.id },
          }),
          refetchType: "all",
        });
      }
      setGenerationPrompt("");
      setIsGenerateOpen(false);
      toast.success(t`Page generated with AI`);
    },
    onError: (error) => {
      toast.error(t`Generation failed: ${error.message}`);
    },
  });

  const handleGenerate = () => {
    const prompt = generationPrompt.trim();
    if (prompt.length < 20) {
      toast.error(t`Add a more specific brief`);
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
                variant="secondary"
                className="h-8 gap-2"
                onClick={() => setIsGenerateOpen(true)}
              >
                <Sparkles className="h-4 w-4" />
                <span className="hidden sm:inline"><Trans>Generate</Trans></span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {t`Generate this page with AI`}
            </TooltipContent>
          </Tooltip>

          <DialogContent>
            <DialogHeader>
              <DialogTitle><Trans>Generate Page</Trans></DialogTitle>
              <DialogDescription>
                <Trans>
                  Describe the business, offer, audience, and tone. This replaces
                  the current page layout with AI-generated sections.
                </Trans>
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-2">
              <Label htmlFor="page-generation-prompt"><Trans>Business Brief</Trans></Label>
              <Textarea
                id="page-generation-prompt"
                value={generationPrompt}
                onChange={(event) => setGenerationPrompt(event.target.value)}
                className="min-h-40"
                placeholder={t`Build a homepage for a family-owned dental clinic in Berlin. Emphasize same-week appointments, gentle care, Invisalign, and strong patient reviews. Tone should feel calm, modern, and trustworthy.`}
              />
            </div>

            <DialogFooter>
              <Button
                variant="secondary"
                onClick={() => setIsGenerateOpen(false)}
                disabled={generateMutation.isPending}
              >
                <Trans>Cancel</Trans>
              </Button>
              <Button
                onClick={handleGenerate}
                disabled={
                  generateMutation.isPending ||
                  generationPrompt.trim().length < 20
                }
              >
                {generateMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <Trans>Generating</Trans>
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    <Trans>Generate Page</Trans>
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}

      {/*<Button asChild variant="secondary" className="h-8 gap-2">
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
      </Button>*/}

      {/*<Button
        variant="secondary"
        className="h-8 gap-2"
        onClick={handleCopyState}
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        <span className="hidden sm:inline">Copy State</span>
      </Button>*/}

      <PublishButton projectId={project.id} />
    </div>
  );
};
