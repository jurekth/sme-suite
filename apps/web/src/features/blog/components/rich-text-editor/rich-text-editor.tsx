import { useCallback, useRef, useState } from "react";
import { LexicalComposer, type InitialConfigType } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin";
import { HorizontalRulePlugin } from "@lexical/react/LexicalHorizontalRulePlugin";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { ListItemNode, ListNode } from "@lexical/list";
import { LinkNode } from "@lexical/link";
import { HorizontalRuleNode } from "@lexical/react/LexicalHorizontalRuleNode";
import {
  sanitizeRichTextUrl,
  type RichTextDocument,
} from "@sme-suite/editor-content/rich-text";
import { useLingui } from "@lingui/react/macro";

import { cn } from "@/lib/utils";
import {
  $buildRichTextDocumentFromEditor,
  $populateEditorFromRichTextDocument,
} from "./conversion";
import {
  BlogImageNode,
  BlogRichTextMediaProvider,
  BlogTableNode,
  BlogYoutubeNode,
} from "./blog-block-nodes";
import { RichTextEditorDraggableBlocks } from "./draggable-blocks";
import { RichTextEditorFloatingToolbar, RichTextEditorSlashMenu } from "./toolbar";

/**
 * Editing surface styling. This is product shell typography (neutral, not the
 * project's Branding); the canonical themed output is rendered by
 * `RichTextContent` from `@sme-suite/editor-content`.
 */
const editorTheme = {
  paragraph: "leading-relaxed",
  heading: {
    h2: "mt-4 text-2xl font-semibold tracking-tight",
    h3: "mt-3 text-xl font-semibold tracking-tight",
  },
  quote: "border-l-2 pl-4 italic text-muted-foreground",
  list: {
    ul: "list-disc pl-6",
    ol: "list-decimal pl-6",
    listitem: "leading-relaxed my-1",
  },
  link: "text-primary underline underline-offset-2",
  hr: "my-4 border-border",
  text: {
    bold: "font-semibold",
    italic: "italic",
    underline: "underline",
    strikethrough: "line-through",
    underlineStrikethrough: "underline line-through",
    code: "rounded bg-muted px-1.5 py-0.5 font-mono text-[0.9em]",
  },
};

export interface RichTextEditorProps {
  /** Initial document. The editor owns its state after mount; remount (key) to reset. */
  initialValue: RichTextDocument;
  onChange: (document: RichTextDocument) => void;
  projectId?: string;
  placeholder?: string;
  className?: string;
}

export function RichTextEditor({
  initialValue,
  onChange,
  projectId,
  placeholder,
  className,
}: RichTextEditorProps) {
  const { t } = useLingui();
  const resolvedPlaceholder = placeholder ?? t`Start writing...`;
  // LexicalComposer reads initialConfig once; keep the first value stable.
  const initialValueRef = useRef(initialValue);
  const [dragAnchorElem, setDragAnchorElem] = useState<HTMLElement | null>(null);
  const setEditorShellRef = useCallback((element: HTMLDivElement | null) => {
    setDragAnchorElem(element);
  }, []);

  const initialConfig: InitialConfigType = {
    namespace: "blog-rich-text",
    theme: editorTheme,
    nodes: [
      HeadingNode,
      QuoteNode,
      ListNode,
      ListItemNode,
      LinkNode,
      HorizontalRuleNode,
      BlogImageNode,
      BlogYoutubeNode,
      BlogTableNode,
    ],
    editorState: () => $populateEditorFromRichTextDocument(initialValueRef.current),
    onError: (error: Error) => {
      throw error;
    },
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <BlogRichTextMediaProvider projectId={projectId}>
        <div className={cn("relative", className)}>
          <div className="relative">
            <div
              ref={setEditorShellRef}
              className="pointer-events-none absolute -left-10 bottom-0 right-0 top-0"
            />
            <RichTextPlugin
              contentEditable={
                <ContentEditable
                  className="ContentEditable__root min-h-[55vh] text-lg leading-relaxed outline-none"
                  aria-label={t`Post body`}
                />
              }
              placeholder={
                <p className="pointer-events-none absolute left-0 top-0 text-lg text-muted-foreground">
                  {resolvedPlaceholder}
                </p>
              }
              ErrorBoundary={LexicalErrorBoundary}
            />
            <HistoryPlugin />
            <ListPlugin />
            <LinkPlugin validateUrl={(url) => sanitizeRichTextUrl(url) !== null} />
            <HorizontalRulePlugin />
            <RichTextEditorSlashMenu />
            <RichTextEditorFloatingToolbar />
            {dragAnchorElem ? (
              <RichTextEditorDraggableBlocks anchorElem={dragAnchorElem} />
            ) : null}
            <OnChangePlugin
              ignoreSelectionChange
              onChange={(editorState) => {
                onChange(editorState.read($buildRichTextDocumentFromEditor));
              }}
            />
          </div>
        </div>
      </BlogRichTextMediaProvider>
    </LexicalComposer>
  );
}
