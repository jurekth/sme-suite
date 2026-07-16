import { ImageIcon, Pencil, Plus, Trash2, Youtube } from "lucide-react";
import { createContext, useContext, useState, type ReactNode, type SyntheticEvent } from "react";
import { Trans, useLingui } from "@lingui/react/macro";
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
import type { MediaId, ProjectId } from "@sme-suite/domain";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ImagePickerPopover, type MediaImage } from "@/features/media/components/image-picker-popover";
import { useMediaUrl } from "@/features/media/hooks/use-media";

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

const BlogMediaContext = createContext<{ projectId?: string }>({});

const DEFAULT_TABLE_ROWS = [
  ["", ""],
  ["", ""],
];

export function BlogRichTextMediaProvider({
  projectId,
  children,
}: {
  projectId?: string;
  children: ReactNode;
}) {
  return (
    <BlogMediaContext.Provider value={{ projectId }}>{children}</BlogMediaContext.Provider>
  );
}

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

function FloatingBlockToolbar({
  visible,
  children,
}: {
  visible?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={[
        "absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2 transition-opacity",
        visible ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100",
      ].join(" ")}
    >
      <div className="flex items-center gap-1 rounded-full border bg-popover px-1.5 py-1 text-popover-foreground shadow-lg">
        {children}
      </div>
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
  const { t } = useLingui();
  const { projectId } = useContext(BlogMediaContext);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const { data: mediaUrlData } = useMediaUrl({
    projectId,
    mediaId: data.mediaId,
    options: { width: 1200, resizeType: "fit" },
    enabled: Boolean(projectId && data.mediaId),
  });
  const src = sanitizeRichTextMediaUrl(mediaUrlData?.url ?? data.mediaUrl ?? data.src ?? "");
  const hasImage = Boolean(src);

  const handleSelectImage = (image: MediaImage) => {
    updateImageNode(editor, nodeKey, {
      mediaId: image.id,
      mediaUrl: undefined,
      src: undefined,
      alt: data.alt?.trim() ? data.alt : image.originalFilename,
    });
  };

  return (
    <figure
      contentEditable={false}
      className="group relative my-4 flex flex-col gap-2"
      onMouseDown={stopEditorEvent}
      onClick={stopEditorEvent}
    >
      <FloatingBlockToolbar visible={!hasImage}>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={hasImage ? t`Change image` : t`Choose image`}
          title={hasImage ? t`Change image` : t`Choose image`}
          className="rounded-full"
          onClick={() => setIsPickerOpen(true)}
          disabled={!projectId}
        >
          <ImageIcon className="h-4 w-4" />
        </Button>

        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t`Image details`}
              title={t`Image details`}
              className="rounded-full"
            >
              <Pencil className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="center" className="w-80 space-y-3 p-3">
            <Input
              value={data.alt ?? ""}
              onChange={(event) => updateImageNode(editor, nodeKey, { alt: event.target.value })}
              onKeyDown={stopEditorEvent}
              placeholder={t`Alt text`}
              aria-label={t`Image alt text`}
            />
            <Input
              value={data.caption ?? ""}
              onChange={(event) =>
                updateImageNode(editor, nodeKey, { caption: event.target.value })
              }
              onKeyDown={stopEditorEvent}
              placeholder={t`Caption`}
              aria-label={t`Image caption`}
            />
          </PopoverContent>
        </Popover>

        {hasImage ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t`Remove image`}
            title={t`Remove image`}
            className="rounded-full text-destructive hover:text-destructive"
            onClick={() =>
              updateImageNode(editor, nodeKey, {
                mediaId: undefined,
                mediaUrl: undefined,
                src: undefined,
              })
            }
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        ) : null}
      </FloatingBlockToolbar>

      {src ? (
        <img
          src={src}
          alt={data.alt ?? ""}
          className="w-full rounded-theme-md border border-theme-border object-cover"
        />
      ) : (
        <button
          type="button"
          className="flex aspect-video w-full items-center justify-center rounded-theme-md border border-dashed bg-muted text-sm text-muted-foreground"
          onClick={() => setIsPickerOpen(true)}
          disabled={!projectId}
        >
          <Trans>Choose an image from the media library.</Trans>
        </button>
      )}

      {data.caption?.trim() ? (
        <figcaption className="text-sm text-theme-muted-foreground">{data.caption}</figcaption>
      ) : null}

      {projectId ? (
        <ImagePickerPopover
          projectId={projectId as ProjectId}
          open={isPickerOpen}
          onOpenChange={setIsPickerOpen}
          onSelect={handleSelectImage}
          selectedId={(data.mediaId || undefined) as MediaId | undefined}
        />
      ) : null}
    </figure>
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
  const { t } = useLingui();
  const embedUrl = getYouTubeEmbedUrl(data.videoId);
  const hasVideo = Boolean(embedUrl);

  const handleVideoChange = (value: string) => {
    updateYoutubeNode(editor, nodeKey, { videoId: parseYouTubeVideoId(value) ?? value.trim() });
  };

  return (
    <div
      contentEditable={false}
      className="group relative my-4"
      onMouseDown={stopEditorEvent}
      onClick={stopEditorEvent}
    >
      <FloatingBlockToolbar visible={!hasVideo}>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={hasVideo ? t`Edit YouTube video` : t`Add YouTube video`}
              title={hasVideo ? t`Edit YouTube video` : t`Add YouTube video`}
              className="rounded-full"
            >
              <Youtube className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="center" className="w-80 space-y-3 p-3">
            <Input
              value={data.videoId}
              onChange={(event) => handleVideoChange(event.target.value)}
              onKeyDown={stopEditorEvent}
              placeholder={t`YouTube URL or video ID`}
              aria-label={t`YouTube URL or video ID`}
            />
            <Input
              value={data.title ?? ""}
              onChange={(event) =>
                updateYoutubeNode(editor, nodeKey, { title: event.target.value })
              }
              onKeyDown={stopEditorEvent}
              placeholder={t`Video title`}
              aria-label={t`YouTube video title`}
            />
          </PopoverContent>
        </Popover>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t`Remove YouTube video`}
          title={t`Remove YouTube video`}
          className="rounded-full text-destructive hover:text-destructive"
          onClick={() => removeNode(editor, nodeKey)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </FloatingBlockToolbar>

      {embedUrl ? (
        <div className="overflow-hidden rounded-theme-md border border-theme-border">
          <iframe
            src={embedUrl}
            title={data.title?.trim() || t`YouTube video`}
            className="aspect-video w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="flex aspect-video items-center justify-center rounded-theme-md border border-dashed bg-muted text-sm text-muted-foreground">
          <Trans>Paste a YouTube URL from the floating toolbar.</Trans>
        </div>
      )}
    </div>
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
  const { t } = useLingui();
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
    <div
      contentEditable={false}
      className="group relative my-4"
      onMouseDown={stopEditorEvent}
      onClick={stopEditorEvent}
    >
      <FloatingBlockToolbar>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={t`Add row`}
          title={t`Add row`}
          className="h-8 rounded-full px-2"
          onClick={addRow}
        >
          <Plus className="h-4 w-4" />
          <Trans>Row</Trans>
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={t`Add column`}
          title={t`Add column`}
          className="h-8 rounded-full px-2"
          onClick={addColumn}
        >
          <Plus className="h-4 w-4" />
          <Trans>Column</Trans>
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={t`Remove row`}
          title={t`Remove row`}
          className="h-8 rounded-full px-2"
          onClick={removeRow}
        >
          <Trans>Row</Trans>
          <Trash2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={t`Remove column`}
          title={t`Remove column`}
          className="h-8 rounded-full px-2"
          onClick={removeColumn}
        >
          <Trans>Column</Trans>
          <Trash2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t`Remove table`}
          title={t`Remove table`}
          className="rounded-full text-destructive hover:text-destructive"
          onClick={() => removeNode(editor, nodeKey)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </FloatingBlockToolbar>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[360px] border-collapse text-left text-sm">
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, columnIndex) => (
                  <td
                    key={columnIndex}
                    className="border border-theme-border p-0 align-top leading-relaxed"
                  >
                    <input
                      value={cell}
                      onChange={(event) => updateCell(rowIndex, columnIndex, event.target.value)}
                      onKeyDown={stopEditorEvent}
                      className="h-10 w-full min-w-32 bg-transparent px-3 py-2 outline-none focus:bg-muted"
                      aria-label={t`Table cell ${rowIndex + 1}, ${columnIndex + 1}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export class BlogImageNode extends DecoratorNode<ReactNode> {
  __mediaId: string;
  __mediaUrl: string;
  __src: string;
  __alt: string;
  __caption: string;

  static getType(): string {
    return "blog-image";
  }

  static clone(node: BlogImageNode): BlogImageNode {
    return new BlogImageNode(
      {
        mediaId: node.__mediaId,
        mediaUrl: node.__mediaUrl,
        src: node.__src,
        alt: node.__alt,
        caption: node.__caption,
      },
      node.__key,
    );
  }

  static importJSON(serializedNode: SerializedBlogImageNode): BlogImageNode {
    return new BlogImageNode(serializedNode);
  }

  constructor(data: Partial<BlogImageData> = {}, key?: NodeKey) {
    super(key);
    this.__mediaId = data.mediaId ?? "";
    this.__mediaUrl = data.mediaUrl ?? "";
    this.__src = data.src ?? "";
    this.__alt = data.alt ?? "";
    this.__caption = data.caption ?? "";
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
      mediaId: this.__mediaId,
      mediaUrl: this.__mediaUrl,
      src: this.__src,
      alt: this.__alt,
      caption: this.__caption,
    };
  }

  getData(): BlogImageData {
    const latest = this.getLatest();
    return {
      mediaId: latest.__mediaId,
      mediaUrl: latest.__mediaUrl,
      src: latest.__src,
      alt: latest.__alt,
      caption: latest.__caption,
    };
  }

  setData(data: BlogImageData): void {
    const writable = this.getWritable();
    writable.__mediaId = data.mediaId ?? "";
    writable.__mediaUrl = data.mediaUrl ?? "";
    writable.__src = data.src ?? "";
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
  return new BlogImageNode(data);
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
