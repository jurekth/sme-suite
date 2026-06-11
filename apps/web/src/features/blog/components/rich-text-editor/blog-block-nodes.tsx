import { ImageIcon, Plus, Table2, Trash2, Youtube } from "lucide-react";
import type { ReactNode, SyntheticEvent } from "react";
import {
  $createParagraphNode,
  $getNodeByKey,
  $getRoot,
  DecoratorNode,
  type EditorConfig,
  type LexicalEditor,
  type NodeKey,
  type SerializedLexicalNode,
} from "lexical";
import {
  getYouTubeEmbedUrl,
  parseYouTubeVideoId,
  sanitizeRichTextMediaUrl,
  type RichTextImageBlock,
  type RichTextTableBlock,
  type RichTextYoutubeBlock,
} from "@sme-suite/editor-content/rich-text";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type SerializedBlogImageNode = SerializedLexicalNode &
  Omit<RichTextImageBlock, "type"> & {
    type: "blog-image";
  };
type SerializedBlogYoutubeNode = SerializedLexicalNode &
  Omit<RichTextYoutubeBlock, "type"> & {
    type: "blog-youtube";
  };
type SerializedBlogTableNode = SerializedLexicalNode &
  Omit<RichTextTableBlock, "type"> & {
    type: "blog-table";
  };

type BlogImageData = Omit<RichTextImageBlock, "type">;
type BlogYoutubeData = Omit<RichTextYoutubeBlock, "type">;
type BlogTableData = Omit<RichTextTableBlock, "type">;

const DEFAULT_TABLE_ROWS = [
  ["", ""],
  ["", ""],
];

function stopEditorEvent(event: SyntheticEvent) {
  event.stopPropagation();
}

function normalizeRows(rows: readonly (readonly string[])[]): string[][] {
  const rowCount = Math.max(1, rows.length);
  const columnCount = Math.max(1, ...rows.map((row) => row.length));

  return Array.from({ length: rowCount }, (_, rowIndex) =>
    Array.from({ length: columnCount }, (_, columnIndex) => rows[rowIndex]?.[columnIndex] ?? ""),
  );
}

function ensureEditableParagraph() {
  const root = $getRoot();
  if (root.getChildrenSize() > 0) return;

  const paragraph = $createParagraphNode();
  root.append(paragraph);
  paragraph.selectStart();
}

function removeNode(editor: LexicalEditor, nodeKey: NodeKey) {
  editor.update(() => {
    const node = $getNodeByKey(nodeKey);
    if (!node) return;

    const previous = node.getPreviousSibling();
    const next = node.getNextSibling();
    node.remove();
    ensureEditableParagraph();

    if (next) {
      next.selectStart();
    } else if (previous) {
      previous.selectEnd();
    }
  });
}

function updateImageNode(
  editor: LexicalEditor,
  nodeKey: NodeKey,
  patch: Partial<BlogImageData>,
) {
  editor.update(() => {
    const node = $getNodeByKey(nodeKey);
    if ($isBlogImageNode(node)) {
      node.setData({ ...node.getData(), ...patch });
    }
  });
}

function updateYoutubeNode(
  editor: LexicalEditor,
  nodeKey: NodeKey,
  patch: Partial<BlogYoutubeData>,
) {
  editor.update(() => {
    const node = $getNodeByKey(nodeKey);
    if ($isBlogYoutubeNode(node)) {
      node.setData({ ...node.getData(), ...patch });
    }
  });
}

function updateTableNode(editor: LexicalEditor, nodeKey: NodeKey, rows: string[][]) {
  editor.update(() => {
    const node = $getNodeByKey(nodeKey);
    if ($isBlogTableNode(node)) {
      node.setData({ rows: normalizeRows(rows) });
    }
  });
}

function BlockShell({
  icon,
  title,
  onRemove,
  children,
}: {
  icon: ReactNode;
  title: string;
  onRemove: () => void;
  children: ReactNode;
}) {
  return (
    <div
      contentEditable={false}
      className="my-4 rounded-lg border bg-background p-3 text-base shadow-sm"
      onMouseDown={stopEditorEvent}
      onClick={stopEditorEvent}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-sm font-semibold">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted">
            {icon}
          </span>
          <span className="truncate">{title}</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Remove ${title.toLowerCase()}`}
          className="rounded-full"
          onClick={onRemove}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      {children}
    </div>
  );
}

function BlogImageEditor({
  editor,
  nodeKey,
  data,
}: {
  editor: LexicalEditor;
  nodeKey: NodeKey;
  data: BlogImageData;
}) {
  const src = sanitizeRichTextMediaUrl(data.src);

  return (
    <BlockShell
      icon={<ImageIcon className="h-4 w-4" />}
      title="Image"
      onRemove={() => removeNode(editor, nodeKey)}
    >
      <div className="space-y-3">
        <Input
          value={data.src}
          onChange={(event) => updateImageNode(editor, nodeKey, { src: event.target.value })}
          onKeyDown={stopEditorEvent}
          placeholder="https://example.com/image.jpg"
          aria-label="Image URL"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            value={data.alt ?? ""}
            onChange={(event) => updateImageNode(editor, nodeKey, { alt: event.target.value })}
            onKeyDown={stopEditorEvent}
            placeholder="Alt text"
            aria-label="Image alt text"
          />
          <Input
            value={data.caption ?? ""}
            onChange={(event) => updateImageNode(editor, nodeKey, { caption: event.target.value })}
            onKeyDown={stopEditorEvent}
            placeholder="Caption"
            aria-label="Image caption"
          />
        </div>
        {src ? (
          <img
            src={src}
            alt={data.alt ?? ""}
            className="aspect-video w-full rounded-md border object-cover"
          />
        ) : (
          <div className="flex aspect-video items-center justify-center rounded-md border border-dashed bg-muted text-sm text-muted-foreground">
            Enter an image URL.
          </div>
        )}
      </div>
    </BlockShell>
  );
}

function BlogYoutubeEditor({
  editor,
  nodeKey,
  data,
}: {
  editor: LexicalEditor;
  nodeKey: NodeKey;
  data: BlogYoutubeData;
}) {
  const embedUrl = getYouTubeEmbedUrl(data.videoId);

  const handleVideoChange = (value: string) => {
    updateYoutubeNode(editor, nodeKey, { videoId: parseYouTubeVideoId(value) ?? value.trim() });
  };

  return (
    <BlockShell
      icon={<Youtube className="h-4 w-4" />}
      title="YouTube"
      onRemove={() => removeNode(editor, nodeKey)}
    >
      <div className="space-y-3">
        <Input
          value={data.videoId}
          onChange={(event) => handleVideoChange(event.target.value)}
          onKeyDown={stopEditorEvent}
          placeholder="YouTube URL or video ID"
          aria-label="YouTube URL or video ID"
        />
        <Input
          value={data.title ?? ""}
          onChange={(event) => updateYoutubeNode(editor, nodeKey, { title: event.target.value })}
          onKeyDown={stopEditorEvent}
          placeholder="Video title"
          aria-label="YouTube video title"
        />
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={data.title?.trim() || "YouTube video"}
            className="aspect-video w-full rounded-md border"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <div className="flex aspect-video items-center justify-center rounded-md border border-dashed bg-muted text-sm text-muted-foreground">
            Paste a YouTube URL or ID.
          </div>
        )}
      </div>
    </BlockShell>
  );
}

function BlogTableEditor({
  editor,
  nodeKey,
  data,
}: {
  editor: LexicalEditor;
  nodeKey: NodeKey;
  data: BlogTableData;
}) {
  const rows = normalizeRows(data.rows);
  const columnCount = rows[0]?.length ?? 1;

  const updateCell = (rowIndex: number, columnIndex: number, value: string) => {
    const nextRows = rows.map((row) => [...row]);
    nextRows[rowIndex] ??= Array.from({ length: columnCount }, () => "");
    nextRows[rowIndex][columnIndex] = value;
    updateTableNode(editor, nodeKey, nextRows);
  };

  const addRow = () => {
    updateTableNode(editor, nodeKey, [...rows, Array.from({ length: columnCount }, () => "")]);
  };

  const addColumn = () => {
    updateTableNode(
      editor,
      nodeKey,
      rows.map((row) => [...row, ""]),
    );
  };

  const removeRow = () => {
    updateTableNode(editor, nodeKey, rows.length > 1 ? rows.slice(0, -1) : rows);
  };

  const removeColumn = () => {
    updateTableNode(
      editor,
      nodeKey,
      columnCount > 1 ? rows.map((row) => row.slice(0, -1)) : rows,
    );
  };

  return (
    <BlockShell
      icon={<Table2 className="h-4 w-4" />}
      title="Table"
      onRemove={() => removeNode(editor, nodeKey)}
    >
      <div className="space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[360px] border-collapse text-sm">
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, columnIndex) => (
                    <td key={columnIndex} className="border p-0">
                      <input
                        value={cell}
                        onChange={(event) => updateCell(rowIndex, columnIndex, event.target.value)}
                        onKeyDown={stopEditorEvent}
                        className="h-10 w-full min-w-32 bg-transparent px-3 outline-none focus:bg-muted"
                        aria-label={`Table cell ${rowIndex + 1}, ${columnIndex + 1}`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={addRow}>
            <Plus className="h-4 w-4" />
            Row
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={addColumn}>
            <Plus className="h-4 w-4" />
            Column
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={removeRow}>
            Remove row
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={removeColumn}>
            Remove column
          </Button>
        </div>
      </div>
    </BlockShell>
  );
}

export class BlogImageNode extends DecoratorNode<ReactNode> {
  __src: string;
  __alt: string;
  __caption: string;

  static getType(): string {
    return "blog-image";
  }

  static clone(node: BlogImageNode): BlogImageNode {
    return new BlogImageNode(node.__src, node.__alt, node.__caption, node.__key);
  }

  static importJSON(serializedNode: SerializedBlogImageNode): BlogImageNode {
    return new BlogImageNode(
      serializedNode.src,
      serializedNode.alt ?? "",
      serializedNode.caption ?? "",
    );
  }

  constructor(src = "", alt = "", caption = "", key?: NodeKey) {
    super(key);
    this.__src = src;
    this.__alt = alt;
    this.__caption = caption;
  }

  createDOM(_config: EditorConfig): HTMLElement {
    const element = document.createElement("div");
    element.contentEditable = "false";
    return element;
  }

  updateDOM(): false {
    return false;
  }

  exportJSON(): SerializedBlogImageNode {
    return {
      type: "blog-image",
      version: 1,
      src: this.__src,
      alt: this.__alt,
      caption: this.__caption,
    };
  }

  getData(): BlogImageData {
    const latest = this.getLatest();
    return {
      src: latest.__src,
      alt: latest.__alt,
      caption: latest.__caption,
    };
  }

  setData(data: BlogImageData): void {
    const writable = this.getWritable();
    writable.__src = data.src;
    writable.__alt = data.alt ?? "";
    writable.__caption = data.caption ?? "";
  }

  decorate(editor: LexicalEditor): ReactNode {
    return <BlogImageEditor editor={editor} nodeKey={this.getKey()} data={this.getData()} />;
  }
}

export class BlogYoutubeNode extends DecoratorNode<ReactNode> {
  __videoId: string;
  __title: string;

  static getType(): string {
    return "blog-youtube";
  }

  static clone(node: BlogYoutubeNode): BlogYoutubeNode {
    return new BlogYoutubeNode(node.__videoId, node.__title, node.__key);
  }

  static importJSON(serializedNode: SerializedBlogYoutubeNode): BlogYoutubeNode {
    return new BlogYoutubeNode(serializedNode.videoId, serializedNode.title ?? "");
  }

  constructor(videoId = "", title = "", key?: NodeKey) {
    super(key);
    this.__videoId = videoId;
    this.__title = title;
  }

  createDOM(_config: EditorConfig): HTMLElement {
    const element = document.createElement("div");
    element.contentEditable = "false";
    return element;
  }

  updateDOM(): false {
    return false;
  }

  exportJSON(): SerializedBlogYoutubeNode {
    return {
      type: "blog-youtube",
      version: 1,
      videoId: this.__videoId,
      title: this.__title,
    };
  }

  getData(): BlogYoutubeData {
    const latest = this.getLatest();
    return {
      videoId: latest.__videoId,
      title: latest.__title,
    };
  }

  setData(data: BlogYoutubeData): void {
    const writable = this.getWritable();
    writable.__videoId = data.videoId;
    writable.__title = data.title ?? "";
  }

  decorate(editor: LexicalEditor): ReactNode {
    return <BlogYoutubeEditor editor={editor} nodeKey={this.getKey()} data={this.getData()} />;
  }
}

export class BlogTableNode extends DecoratorNode<ReactNode> {
  __rows: string[][];

  static getType(): string {
    return "blog-table";
  }

  static clone(node: BlogTableNode): BlogTableNode {
    return new BlogTableNode(normalizeRows(node.__rows), node.__key);
  }

  static importJSON(serializedNode: SerializedBlogTableNode): BlogTableNode {
    return new BlogTableNode(serializedNode.rows);
  }

  constructor(rows: string[][] = DEFAULT_TABLE_ROWS, key?: NodeKey) {
    super(key);
    this.__rows = normalizeRows(rows);
  }

  createDOM(_config: EditorConfig): HTMLElement {
    const element = document.createElement("div");
    element.contentEditable = "false";
    return element;
  }

  updateDOM(): false {
    return false;
  }

  exportJSON(): SerializedBlogTableNode {
    return {
      type: "blog-table",
      version: 1,
      rows: normalizeRows(this.__rows),
    };
  }

  getData(): BlogTableData {
    return { rows: normalizeRows(this.getLatest().__rows) };
  }

  setData(data: BlogTableData): void {
    const writable = this.getWritable();
    writable.__rows = normalizeRows(data.rows);
  }

  decorate(editor: LexicalEditor): ReactNode {
    return <BlogTableEditor editor={editor} nodeKey={this.getKey()} data={this.getData()} />;
  }
}

export function $createBlogImageNode(data: Partial<BlogImageData> = {}): BlogImageNode {
  return new BlogImageNode(data.src ?? "", data.alt ?? "", data.caption ?? "");
}

export function $createBlogYoutubeNode(data: Partial<BlogYoutubeData> = {}): BlogYoutubeNode {
  return new BlogYoutubeNode(data.videoId ?? "", data.title ?? "");
}

export function $createBlogTableNode(data: Partial<BlogTableData> = {}): BlogTableNode {
  return new BlogTableNode(data.rows ?? DEFAULT_TABLE_ROWS);
}

export function $isBlogImageNode(node: unknown): node is BlogImageNode {
  return node instanceof BlogImageNode;
}

export function $isBlogYoutubeNode(node: unknown): node is BlogYoutubeNode {
  return node instanceof BlogYoutubeNode;
}

export function $isBlogTableNode(node: unknown): node is BlogTableNode {
  return node instanceof BlogTableNode;
}
