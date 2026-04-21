/**
 * TextBlockAtom - Rich Text Block Component
 *
 * Renders Lexical JSON content as themed HTML.
 * This is a pure rendering component with NO Lexical dependency.
 * The editor-side component (EditableTextBlock) lives in apps/web.
 *
 * Props:
 * - content: Lexical JSON string (serialized editor state)
 * - align: Text alignment ('left' | 'center' | 'right')
 */

import { cn } from '../utils/cn';

export interface TextBlockAtomProps {
  /** Lexical JSON string representing the editor state */
  content: string;
  /** Text alignment */
  align?: 'left' | 'center' | 'right';
  /** Additional className */
  className?: string;
}

interface LexicalNode {
  type: string;
  text?: string;
  tag?: string;
  format?: number;
  children?: LexicalNode[];
  url?: string;
  direction?: string;
  indent?: number;
  listType?: string;
  value?: number;
}

const FORMAT_BOLD = 1;
const FORMAT_ITALIC = 2;
const FORMAT_STRIKETHROUGH = 8;
const FORMAT_UNDERLINE = 4;

function renderTextNode(node: LexicalNode, key: string): React.ReactNode {
  let text: React.ReactNode = node.text ?? '';
  const format = node.format ?? 0;

  if (format & FORMAT_BOLD) {
    text = <strong key={key}>{text}</strong>;
  }
  if (format & FORMAT_ITALIC) {
    text = <em key={key}>{text}</em>;
  }
  if (format & FORMAT_UNDERLINE) {
    text = <u key={key}>{text}</u>;
  }
  if (format & FORMAT_STRIKETHROUGH) {
    text = <s key={key}>{text}</s>;
  }

  return text;
}

function renderLinkNode(node: LexicalNode, key: string): React.ReactNode {
  const children = node.children?.map((child, i) =>
    renderInlineNode(child, `${key}-${i}`)
  );
  return (
    <a
      key={key}
      href={node.url ?? '#'}
      className="text-theme-primary underline hover:opacity-80"
      {...(node.url?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  );
}

function renderInlineNode(node: LexicalNode, key: string): React.ReactNode {
  switch (node.type) {
    case 'text':
      return renderTextNode(node, key);
    case 'link':
      return renderLinkNode(node, key);
    case 'linebreak':
      return <br key={key} />;
    default:
      if (node.children) {
        return node.children.map((child, i) =>
          renderInlineNode(child, `${key}-${i}`)
        );
      }
      return null;
  }
}

function renderListNode(node: LexicalNode, key: string): React.ReactNode {
  const Tag = node.listType === 'number' ? 'ol' : 'ul';
  const children = node.children?.map((listItem, i) => {
    if (listItem.type === 'listitem') {
      const inner = listItem.children?.map((child, j) =>
        renderInlineNode(child, `${key}-${i}-${j}`)
      );
      return <li key={`${key}-${i}`}>{inner}</li>;
    }
    return null;
  });

  return (
    <Tag key={key} className={cn('m-0 pl-6', Tag === 'ol' ? 'list-decimal' : 'list-disc')}>
      {children}
    </Tag>
  );
}

function renderHeadingNode(node: LexicalNode, key: string): React.ReactNode {
  const tag = node.tag ?? 'h2';
  const children = node.children?.map((child, i) =>
    renderInlineNode(child, `${key}-${i}`)
  );

  const sizeClass =
    tag === 'h2'
      ? 'text-[var(--text-theme-3xl)]'
      : tag === 'h3'
        ? 'text-[var(--text-theme-xl)]'
        : tag === 'h4'
          ? 'text-[var(--text-theme-lg)]'
          : 'text-[var(--text-theme-3xl)]';

  const HeadingTag = tag as 'h2' | 'h3' | 'h4';

  return (
    <HeadingTag
      key={key}
      className={cn(
        'm-0 font-medium leading-[1.15] tracking-tight text-theme-foreground',
        sizeClass
      )}
      style={{ fontFamily: 'var(--font-theme-heading)' }}
    >
      {children}
    </HeadingTag>
  );
}

function renderParagraphNode(node: LexicalNode, key: string): React.ReactNode {
  const children = node.children?.map((child, i) =>
    renderInlineNode(child, `${key}-${i}`)
  );
  return (
    <p key={key} className="m-0 leading-relaxed tracking-normal text-theme-muted-foreground"
      style={{ fontFamily: 'var(--font-theme-body)' }}>
      {children}
    </p>
  );
}

function renderQuoteNode(node: LexicalNode, key: string): React.ReactNode {
  const children = node.children?.map((child, i) =>
    renderInlineNode(child, `${key}-${i}`)
  );
  return (
    <blockquote
      key={key}
      className="m-0 border-l-4 border-theme-primary pl-4 italic text-theme-muted-foreground"
      style={{ fontFamily: 'var(--font-theme-body)' }}
    >
      {children}
    </blockquote>
  );
}

function renderNode(node: LexicalNode, key: string): React.ReactNode {
  switch (node.type) {
    case 'heading':
      return renderHeadingNode(node, key);
    case 'paragraph':
      return renderParagraphNode(node, key);
    case 'list':
      return renderListNode(node, key);
    case 'quote':
      return renderQuoteNode(node, key);
    default:
      return null;
  }
}

function parseContent(content: string): LexicalNode[] | null {
  try {
    const parsed = JSON.parse(content);
    if (parsed?.root?.children) {
      return parsed.root.children;
    }
    return null;
  } catch {
    return null;
  }
}

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} as const;

export const TextBlockAtom: React.FC<TextBlockAtomProps> = ({
  content,
  align = 'left',
  className,
}) => {
  const nodes = parseContent(content);

  if (!nodes || nodes.length === 0) {
    return (
      <div
        className={cn(
          ALIGN_CLASSES[align],
          className
        )}
        data-atom="text-block"
        style={{ fontFamily: 'var(--font-theme-body)' }}
      >
        <p className="m-0 leading-relaxed tracking-normal text-theme-muted-foreground">
          {content || '\u00A0'}
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn('', ALIGN_CLASSES[align], className)}
      data-atom="text-block"
    >
      {nodes.map((node, i) => renderNode(node, `tb-${i}`))}
    </div>
  );
};

export default TextBlockAtom;