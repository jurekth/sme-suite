/**
 * EditableTextBlock - Lexical Rich Text Editor Wrapper
 *
 * Wraps TextBlockAtom for display and provides a full Lexical
 * rich text editor on double-click.
 *
 * Content is stored as Lexical-serialized JSON in node.props.content.
 * When content is empty, Lexical initializes with its own default state.
 */

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { cn } from '@/lib/utils';
import {
  TextBlockAtom,
  type TextBlockAtomProps,
} from '@sme-suite/editor-content';
import { useBuilderStore } from '@f/page-editor/lib/store';

import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { LinkPlugin } from '@lexical/react/LexicalLinkPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $getSelection,
  $isRangeSelection,
  FORMAT_TEXT_COMMAND,
  type EditorState,
  type LexicalEditor,
  $createParagraphNode,
} from 'lexical';
import { HeadingNode, $createHeadingNode, $createQuoteNode } from '@lexical/rich-text';
import { ListNode, ListItemNode, INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND } from '@lexical/list';
import { LinkNode } from '@lexical/link';
import { $setBlocksType } from '@lexical/selection';

interface EditableTextBlockProps extends TextBlockAtomProps {
  nodeId: string;
  isSelected: boolean;
  onEditModeChange?: (isEditing: boolean) => void;
}

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} as const;

function isValidLexicalJson(str: string): boolean {
  if (!str) return false;
  try {
    const parsed = JSON.parse(str);
    return parsed?.root?.children != null;
  } catch {
    return false;
  }
}

function ToolbarButton({
  label,
  active,
  onMouseDown,
}: {
  label: string;
  active?: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault();
        onMouseDown(e);
      }}
      className={cn(
        'px-3 py-2 rounded-sm hover:bg-zinc-200 transition-colors text-sm font-medium',
        active && 'bg-neutral-100 font-bold'
      )}
    >
      {label}
    </button>
  );
}

function TextBlockToolbar({ editor }: { editor: LexicalEditor }) {
  const [activeFormats, setActiveFormats] = useState<Set<string>>(new Set());

  useEffect(() => {
    const unregisterUpdate = editor.registerUpdateListener(() => {
      const newFormats = new Set<string>();
      editor.getEditorState().read(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          if (selection.hasFormat('bold')) newFormats.add('bold');
          if (selection.hasFormat('italic')) newFormats.add('italic');
          if (selection.hasFormat('underline')) newFormats.add('underline');
          if (selection.hasFormat('strikethrough')) newFormats.add('strikethrough');
          const node = selection.anchor.getNode();
          const element = node.getParentOrThrow();
          const type = element.getType();
          if (type === 'heading') {
            const tag = (element as any).getTag?.() ?? 'h2';
            newFormats.add(tag);
          } else {
            newFormats.add(type);
          }
        }
      });
      setActiveFormats(newFormats);
    });

    return unregisterUpdate;
  }, [editor]);

  return (
    <div className="flex items-center gap-0.5 px-1 py-1 rounded-md bg-white dark:bg-zinc-800 shadow-md border border-zinc-200 dark:border-zinc-700">
      <ToolbarButton label="B" active={activeFormats.has('bold')} onMouseDown={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')} />
      <ToolbarButton label="I" active={activeFormats.has('italic')} onMouseDown={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')} />
      <ToolbarButton label="U" active={activeFormats.has('underline')} onMouseDown={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline')} />
      <ToolbarButton label="S" active={activeFormats.has('strikethrough')} onMouseDown={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'strikethrough')} />
      <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-600 mx-0.5" />
      <ToolbarButton label="H2" active={activeFormats.has('h2')} onMouseDown={() => { editor.update(() => { const sel = $getSelection(); if ($isRangeSelection(sel)) $setBlocksType(sel, () => $createHeadingNode('h2')); }); }} />
      <ToolbarButton label="H3" active={activeFormats.has('h3')} onMouseDown={() => { editor.update(() => { const sel = $getSelection(); if ($isRangeSelection(sel)) $setBlocksType(sel, () => $createHeadingNode('h3')); }); }} />
      <ToolbarButton label="P" active={activeFormats.has('paragraph')} onMouseDown={() => { editor.update(() => { const sel = $getSelection(); if ($isRangeSelection(sel)) $setBlocksType(sel, () => $createParagraphNode()); }); }} />
      <ToolbarButton label="&ldquo;" active={activeFormats.has('quote')} onMouseDown={() => { editor.update(() => { const sel = $getSelection(); if ($isRangeSelection(sel)) $setBlocksType(sel, () => $createQuoteNode()); }); }} />
      <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-600 mx-0.5" />
      <ToolbarButton label="UL" active={activeFormats.has('list')} onMouseDown={() => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)} />
      <ToolbarButton label="OL" active={activeFormats.has('list')} onMouseDown={() => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)} />
    </div>
  );
}

function EditorPlugins({
  onSave,
}: {
  onSave: (state: EditorState) => void;
}) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    const rootElement = editor.getRootElement();
    if (rootElement) {
      rootElement.focus();
    }
  }, [editor]);

  return (
    <>
      <HistoryPlugin />
      <ListPlugin />
      <LinkPlugin />
      <OnChangePlugin onChange={onSave} ignoreSelectionChange />
    </>
  );
}

function ToolbarManager({
  onEditorReady,
}: {
  onEditorReady: (editor: LexicalEditor) => void;
}) {
  const [editor] = useLexicalComposerContext();
  useEffect(() => {
    onEditorReady(editor);
  }, [editor, onEditorReady]);
  return null;
}

function EditorWithToolbar({
  initialContent,
  align = 'left',
  onSave,
  onClose,
}: {
  initialContent: string;
  align?: 'left' | 'center' | 'right';
  onSave: (json: string) => void;
  onClose: () => void;
}) {
  const [editor, setEditor] = useState<LexicalEditor | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleEditorChange = useCallback(
    (editorState: EditorState) => {
      const json = JSON.stringify(editorState.toJSON());
      onSave(json);
    },
    [onSave],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    },
    [onClose],
  );

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const hasValidContent = isValidLexicalJson(initialContent);

  const editorConfig = {
    namespace: 'TextBlockEditor',
    theme: {
      heading: {
        h2: 'm-0 font-medium leading-[1.15] tracking-tight text-theme-foreground',
        h3: 'm-0 font-medium leading-[1.15] tracking-tight text-theme-foreground',
      },
      text: {
        bold: 'font-bold',
        italic: 'italic',
        underline: 'underline',
        strikethrough: 'line-through',
      },
      list: {
        ul: 'm-0 pl-6 list-disc',
        ol: 'm-0 pl-6 list-decimal',
        listitem: 'm-0',
      },
      link: 'text-theme-primary underline hover:opacity-80',
      paragraph: 'm-0 leading-relaxed tracking-normal text-theme-muted-foreground',
      quote: 'm-0 border-l-4 border-theme-primary pl-4 italic text-theme-muted-foreground',
    },
    nodes: [HeadingNode, ListNode, ListItemNode, LinkNode],
    editable: true,
    editorState: hasValidContent ? initialContent : undefined,
    onError: (error: Error) => {
      console.error('[TextBlockEditor]', error);
    },
  };

  return (
    <LexicalComposer key={hasValidContent ? 'with-content' : 'empty'} initialConfig={editorConfig}>
      <div
        ref={containerRef}
        className="relative"
        onKeyDown={handleKeyDown}
      >
        {editor && (
          <div className="absolute -top-14 left-0 z-10">
            <TextBlockToolbar editor={editor} />
          </div>
        )}
        <div className={cn(ALIGN_CLASSES[align])}>
          <RichTextPlugin
            contentEditable={
              <ContentEditable
                className="outline-none"
                style={{ fontFamily: 'var(--font-theme-body)' }}
              />
            }
            ErrorBoundary={LexicalErrorBoundary}
          />
        </div>
        <EditorPlugins onSave={handleEditorChange} />
        <ToolbarManager onEditorReady={setEditor} />
      </div>
    </LexicalComposer>
  );
}

export const EditableTextBlock: React.FC<EditableTextBlockProps> = ({
  nodeId,
  isSelected,
  onEditModeChange,
  content,
  align = 'left',
  className,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editKey, setEditKey] = useState(0);

  useEffect(() => {
    onEditModeChange?.(isEditing);
  }, [isEditing, onEditModeChange]);

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      setEditKey((k) => k + 1);
      setIsEditing(true);
    },
    [],
  );

  const handleSave = useCallback(
    (json: string) => {
      useBuilderStore.getState().updateSettings(nodeId, { content: json });
    },
    [nodeId],
  );

  const handleClose = useCallback(() => {
    setIsEditing(false);
  }, []);

  if (isEditing) {
    return (
      <div key={`editing-${editKey}`} data-editing="true" data-atom="text-block" className="w-full">
        <EditorWithToolbar
          initialContent={content}
          align={align}
          onSave={handleSave}
          onClose={handleClose}
        />
      </div>
    );
  }

  return (
    <div
      key="display"
      onDoubleClick={handleDoubleClick}
      className="cursor-text"
    >
      <TextBlockAtom content={content} align={align} className={className} />
    </div>
  );
};

export default EditableTextBlock;