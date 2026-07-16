import {
  $createLineBreakNode,
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  $isElementNode,
  $isLineBreakNode,
  $isParagraphNode,
  $isTextNode,
  type ElementNode,
  type LexicalNode,
  type TextFormatType,
} from "lexical";
import {
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
  $isQuoteNode,
  type HeadingTagType,
} from "@lexical/rich-text";
import {
  $createListItemNode,
  $createListNode,
  $isListItemNode,
  $isListNode,
  type ListNode,
} from "@lexical/list";
import { $createLinkNode, $isLinkNode } from "@lexical/link";
import {
  $createHorizontalRuleNode,
  $isHorizontalRuleNode,
} from "@lexical/react/LexicalHorizontalRuleNode";
import {
  RICH_TEXT_DOCUMENT_VERSION,
  type RichTextBlock,
  type RichTextDocument,
  type RichTextInlineNode,
  type RichTextMark,
  type RichTextTextNode,
} from "@sme-suite/editor-content/rich-text";
import {
  $createBlogImageNode,
  $createBlogTableNode,
  $createBlogYoutubeNode,
  $isBlogImageNode,
  $isBlogTableNode,
  $isBlogYoutubeNode,
} from "./blog-block-nodes";

/**
 * Two-way conversion between Lexical editor state and the portable rich text
 * document owned by `@sme-suite/editor-content`. Lexical is an editing detail
 * of the web app; nothing outside this folder should depend on it.
 */

const RICH_TEXT_MARKS: readonly RichTextMark[] = [
  "bold",
  "italic",
  "underline",
  "strikethrough",
  "code",
];

// ---------------------------------------------------------------------------
// Document -> Lexical
// ---------------------------------------------------------------------------

function $createMarkedTextNode(text: string, marks: readonly RichTextMark[] | undefined) {
  const node = $createTextNode(text);
  for (const mark of marks ?? []) {
    node.toggleFormat(mark as TextFormatType);
  }
  return node;
}

function $appendInlineNodes(parent: ElementNode, children: readonly RichTextInlineNode[]) {
  for (const child of children) {
    if (child.type === "link") {
      const link = $createLinkNode(child.url);
      for (const textChild of child.children) {
        link.append($createMarkedTextNode(textChild.text, textChild.marks));
      }
      parent.append(link);
      continue;
    }

    // The portable model encodes soft line breaks as "\n" inside text nodes.
    const segments = child.text.split("\n");
    segments.forEach((segment, index) => {
      if (index > 0) parent.append($createLineBreakNode());
      if (segment) parent.append($createMarkedTextNode(segment, child.marks));
    });
  }
}

function $blockToLexicalNode(block: RichTextBlock): LexicalNode {
  switch (block.type) {
    case "paragraph": {
      const paragraph = $createParagraphNode();
      $appendInlineNodes(paragraph, block.children);
      return paragraph;
    }
    case "heading": {
      const heading = $createHeadingNode(`h${block.level}` as HeadingTagType);
      $appendInlineNodes(heading, block.children);
      return heading;
    }
    case "quote": {
      const quote = $createQuoteNode();
      $appendInlineNodes(quote, block.children);
      return quote;
    }
    case "list": {
      const list = $createListNode(block.listType === "ordered" ? "number" : "bullet");
      for (const item of block.items) {
        const listItem = $createListItemNode();
        $appendInlineNodes(listItem, item);
        list.append(listItem);
      }
      return list;
    }
    case "divider":
      return $createHorizontalRuleNode();
    case "image":
      return $createBlogImageNode({
        mediaId: block.mediaId,
        mediaUrl: block.mediaUrl,
        src: block.src,
        alt: block.alt,
        caption: block.caption,
      });
    case "youtube":
      return $createBlogYoutubeNode({
        videoId: block.videoId,
        title: block.title,
      });
    case "table":
      return $createBlogTableNode({ rows: block.rows });
  }
}

/** Replace the editor contents with the given document. Run inside an editor update. */
export function $populateEditorFromRichTextDocument(document: RichTextDocument): void {
  const root = $getRoot();
  root.clear();

  const nodes = document.blocks.map($blockToLexicalNode);
  if (nodes.length === 0) {
    nodes.push($createParagraphNode());
  }

  root.append(...nodes);
}

// ---------------------------------------------------------------------------
// Lexical -> Document
// ---------------------------------------------------------------------------

function textNodeToRichText(node: LexicalNode): RichTextTextNode | null {
  if (!$isTextNode(node)) return null;

  const marks = RICH_TEXT_MARKS.filter((mark) => node.hasFormat(mark as TextFormatType));
  const text = node.getTextContent();
  if (!text) return null;

  return marks.length > 0 ? { type: "text", text, marks } : { type: "text", text };
}

function $collectInlineNodes(node: LexicalNode, out: RichTextInlineNode[]) {
  if ($isLineBreakNode(node)) {
    out.push({ type: "text", text: "\n" });
    return;
  }

  if ($isTextNode(node)) {
    const textNode = textNodeToRichText(node);
    if (textNode) out.push(textNode);
    return;
  }

  if ($isLinkNode(node)) {
    const children: RichTextTextNode[] = [];
    for (const child of node.getChildren()) {
      const textNode = textNodeToRichText(child);
      if (textNode) children.push(textNode);
    }
    if (children.length > 0) {
      out.push({ type: "link", url: node.getURL(), children });
    }
    return;
  }

  if ($isElementNode(node)) {
    for (const child of node.getChildren()) {
      $collectInlineNodes(child, out);
    }
  }
}

function $collectInlineChildren(node: ElementNode): RichTextInlineNode[] {
  const out: RichTextInlineNode[] = [];
  for (const child of node.getChildren()) {
    $collectInlineNodes(child, out);
  }
  return out;
}

function $collectListItems(list: ListNode, items: RichTextInlineNode[][]) {
  for (const item of list.getChildren()) {
    if (!$isListItemNode(item)) continue;

    const inline: RichTextInlineNode[] = [];
    const nestedLists: ListNode[] = [];

    for (const child of item.getChildren()) {
      if ($isListNode(child)) {
        nestedLists.push(child);
      } else {
        $collectInlineNodes(child, inline);
      }
    }

    if (inline.length > 0) items.push(inline);

    // The portable model is single-level; nested list items are flattened.
    for (const nested of nestedLists) {
      $collectListItems(nested, items);
    }
  }
}

/** Convert the current editor contents to a portable document. Run inside an editor read. */
export function $buildRichTextDocumentFromEditor(): RichTextDocument {
  const blocks: RichTextBlock[] = [];

  for (const child of $getRoot().getChildren()) {
    if ($isHeadingNode(child)) {
      const tag = child.getTag();
      blocks.push({
        type: "heading",
        level: tag === "h1" || tag === "h2" ? 2 : 3,
        children: $collectInlineChildren(child),
      });
      continue;
    }

    if ($isQuoteNode(child)) {
      blocks.push({ type: "quote", children: $collectInlineChildren(child) });
      continue;
    }

    if ($isListNode(child)) {
      const items: RichTextInlineNode[][] = [];
      $collectListItems(child, items);
      blocks.push({
        type: "list",
        listType: child.getListType() === "number" ? "ordered" : "bullet",
        items,
      });
      continue;
    }

    if ($isHorizontalRuleNode(child)) {
      blocks.push({ type: "divider" });
      continue;
    }

    if ($isBlogImageNode(child)) {
      const data = child.getData();
      blocks.push({
        type: "image",
        mediaId: data.mediaId || undefined,
        mediaUrl: data.mediaUrl || undefined,
        src: data.src || undefined,
        alt: data.alt || undefined,
        caption: data.caption || undefined,
      });
      continue;
    }

    if ($isBlogYoutubeNode(child)) {
      const data = child.getData();
      blocks.push({
        type: "youtube",
        videoId: data.videoId,
        title: data.title,
      });
      continue;
    }

    if ($isBlogTableNode(child)) {
      blocks.push({ type: "table", rows: child.getData().rows });
      continue;
    }

    if ($isParagraphNode(child)) {
      blocks.push({ type: "paragraph", children: $collectInlineChildren(child) });
      continue;
    }

    // Unknown block types degrade to a plain paragraph instead of being lost.
    if ($isElementNode(child)) {
      const children = $collectInlineChildren(child);
      if (children.length > 0) {
        blocks.push({ type: "paragraph", children });
      }
    }
  }

  return { version: RICH_TEXT_DOCUMENT_VERSION, blocks };
}
