import { Pen } from "lucide-react";

import { cn } from "@/lib/utils";
import { Trans, useLingui } from "@lingui/react/macro";

import type { BuilderDocumentContent } from "../lib/page-content";
import type { EditorDocumentScope } from "../hooks/use-editor-document-persistence";
import { PublicNodeTree } from "./public-page-renderer";
import { PageRenderer } from "./section/section-renderer";
import { Button } from "@/components/ui/button";

interface ContextualSiteCanvasProps {
  projectId: string;
  activeScope: EditorDocumentScope;
  documents: Record<EditorDocumentScope, BuilderDocumentContent>;
  onEnterScope: (scope: EditorDocumentScope) => void;
  onExitToPage: () => void;
}

interface DocumentRegionProps extends ContextualSiteCanvasProps {
  scope: EditorDocumentScope;
}

const sharedScopeLabels: Record<Extract<EditorDocumentScope, "header" | "footer">, string> = {
  header: "shared header",
  footer: "shared footer",
};

function SharedLayoutEditOverlay({
  scope,
  onEnterScope,
}: {
  scope: Extract<EditorDocumentScope, "header" | "footer">;
  onEnterScope: (scope: EditorDocumentScope) => void;
}) {
  const { t } = useLingui();
  return (
    <button
      type="button"
      aria-label={t`Edit ${sharedScopeLabels[scope]}`}
      className={cn(
        "group absolute inset-0 z-30 flex items-center justify-center",
        "bg-neutral-950/0 text-neutral-950 transition-colors",
        "hover:bg-overlay-back focus-visible:bg-neutral-950/15 focus-visible:outline-none",
      )}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onEnterScope(scope);
      }}
    >
      <Button variant="overlay" className="opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        <Pen className="size-3" />
        <Trans>Edit shared {scope}</Trans>
      </Button>
    </button>
  );
}

function InactiveDocumentScrim({ label }: { label: string }) {
  const { t } = useLingui();
  return (
    <div
      aria-label={t`${label} preview disabled while editing shared layout`}
      className="absolute inset-0 z-30 bg-neutral-950/35 backdrop-blur-[1px]"
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={(event) => event.stopPropagation()}
    />
  );
}

function SharedEditingBanner({
  activeScope,
  onExitToPage,
}: {
  activeScope: Exclude<EditorDocumentScope, "page">;
  onExitToPage: () => void;
}) {
  const isHeader = activeScope === "header";
  const translate = isHeader ? "-bottom-12" : "-top-12";

  return (
    <div
      className={cn(
        "absolute left-1/2 z-40 -translate-x-1/2",
        translate,
        "flex items-center gap-3 rounded-lg border border-page-editor-accent/20 bg-white/95 px-4 py-2 text-sm shadow-md backdrop-blur",
      )}
    >
      <div className="min-w-0 hidden sm:block">
        <p className="font-medium text-neutral-950">
          <Trans>Editing {sharedScopeLabels[activeScope]}</Trans>
        </p>
        <p className="text-xs text-neutral-500">
          <Trans>The page remains visible as a read-only preview.</Trans>
        </p>
      </div>
      <div className="min-w-0 sm:hidden">
        <p className="font-medium text-neutral-950">
          <Trans>Editing {sharedScopeLabels[activeScope]}</Trans>
        </p>
      </div>
      <button
        type="button"
        className="inline-flex h-8 shrink-0 items-center rounded-md bg-page-editor-accent px-3 text-xs font-medium text-white"
        onClick={(event) => {
          event.stopPropagation();
          onExitToPage();
        }}
      >
        <Trans>Done</Trans>
      </button>
    </div>
  );
}

function DocumentRegion(props: DocumentRegionProps) {
  const {
    activeScope,
    documents,
    onEnterScope,
    onExitToPage,
    projectId,
    scope,
  } = props;
  const { t } = useLingui();
  const isActive = scope === activeScope;
  const isSharedScope = scope === "header" || scope === "footer";
  const isSharedEditing = activeScope !== "page";
  const showSharedEditingBanner = isSharedEditing && scope === activeScope;

  return (
    <div
      className={cn(
        "relative",
        scope === "page" ? "min-h-[420px]" : "min-h-10",
      )}
      data-document-scope={scope}
      data-document-active={isActive || undefined}
    >
      {isActive ? (
        <PageRenderer />
      ) : (
        <PublicNodeTree
          projectId={projectId}
          document={documents[scope]}
        />
      )}

      {showSharedEditingBanner ? (
        <SharedEditingBanner
          activeScope={activeScope}
          onExitToPage={onExitToPage}
        />
      ) : null}

      {!isActive && isSharedScope && activeScope === "page" ? (
        <SharedLayoutEditOverlay
          scope={scope}
          onEnterScope={onEnterScope}
        />
      ) : null}

      {!isActive && isSharedEditing ? (
        <InactiveDocumentScrim
          label={scope === "page" ? t`Page` : sharedScopeLabels[scope]}
        />
      ) : null}
    </div>
  );
}

export function ContextualSiteCanvas(props: ContextualSiteCanvasProps) {
  return (
    <div className="relative min-h-full">
      <DocumentRegion {...props} scope="header" />
      <DocumentRegion {...props} scope="page" />
      <DocumentRegion {...props} scope="footer" />
    </div>
  );
}