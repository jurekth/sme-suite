import { PanelBottom, PanelTop } from "lucide-react";

import { cn } from "@/lib/utils";

import type { BuilderDocumentContent } from "../lib/page-content";
import type { EditorDocumentScope } from "../hooks/use-editor-document-persistence";
import { PublicNodeTree } from "./public-page-renderer";
import { PageRenderer } from "./section/section-renderer";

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
  const Icon = scope === "header" ? PanelTop : PanelBottom;

  return (
    <button
      type="button"
      aria-label={`Edit ${sharedScopeLabels[scope]}`}
      className={cn(
        "group absolute inset-0 z-30 flex items-center justify-center",
        "bg-neutral-950/0 text-neutral-950 transition-colors",
        "hover:bg-neutral-950/15 focus-visible:bg-neutral-950/15 focus-visible:outline-none",
      )}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onEnterScope(scope);
      }}
    >
      <span className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/95 px-4 py-2 text-sm font-medium opacity-0 shadow-sm backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        <Icon className="h-4 w-4 text-page-editor-accent" />
        Edit shared component
      </span>
    </button>
  );
}

function InactiveDocumentScrim({ label }: { label: string }) {
  return (
    <div
      aria-label={`${label} preview disabled while editing shared layout`}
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
  return (
    <div className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-page-editor-accent/20 bg-white/95 px-4 py-2 text-sm shadow-sm backdrop-blur">
      <div className="min-w-0">
        <p className="font-medium text-neutral-950">
          Editing {sharedScopeLabels[activeScope]}
        </p>
        <p className="text-xs text-neutral-500">
          The page remains visible as a read-only preview.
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
        Done
      </button>
    </div>
  );
}

function DocumentRegion(props: DocumentRegionProps) {
  const {
    activeScope,
    documents,
    onEnterScope,
    projectId,
    scope,
  } = props;
  const isActive = scope === activeScope;
  const isSharedScope = scope === "header" || scope === "footer";
  const isSharedEditing = activeScope !== "page";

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

      {!isActive && isSharedScope && activeScope === "page" ? (
        <SharedLayoutEditOverlay
          scope={scope}
          onEnterScope={onEnterScope}
        />
      ) : null}

      {!isActive && isSharedEditing ? (
        <InactiveDocumentScrim
          label={scope === "page" ? "Page" : sharedScopeLabels[scope]}
        />
      ) : null}
    </div>
  );
}

export function ContextualSiteCanvas(props: ContextualSiteCanvasProps) {
  const { activeScope, onExitToPage } = props;

  return (
    <div className="relative min-h-full">
      {activeScope !== "page" ? (
        <SharedEditingBanner
          activeScope={activeScope}
          onExitToPage={onExitToPage}
        />
      ) : null}

      <DocumentRegion {...props} scope="header" />
      <DocumentRegion {...props} scope="page" />
      <DocumentRegion {...props} scope="footer" />
    </div>
  );
}
