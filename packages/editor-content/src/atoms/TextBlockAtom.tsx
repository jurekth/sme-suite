import { cn } from '../utils/cn';

export interface TextBlockAtomProps {
  content: string;
  align?: 'left' | 'center' | 'right';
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
      className="font-medium text-indigo-600 underline decoration-indigo-200 underline-offset-4 transition-colors hover:text-indigo-500"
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
    <Tag
      key={key}
      className={cn(
        'm-0 space-y-2 pl-6 text-base leading-7 text-neutral-600',
        Tag === 'ol' ? 'list-decimal' : 'list-disc'
      )}
    >
      {children}
    </Tag>
  );
}

function renderHeadingNode(node: LexicalNode, key: string): React.ReactNode {
  const tag = node.tag ?? 'h2';
  const children = node.children?.map((child, i) =>
    renderInlineNode(child, `${key}-${i}`)
  );

  const HeadingTag = tag as 'h2' | 'h3' | 'h4';

  const sizeClass =
    tag === 'h2'
      ? 'text-4xl sm:text-5xl'
      : tag === 'h3'
        ? 'text-2xl sm:text-3xl'
        : 'text-xl sm:text-2xl';

  return (
    <HeadingTag
      key={key}
      className={cn(
        'm-0 font-semibold leading-tight tracking-tight text-neutral-950',
        sizeClass
      )}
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
    <p key={key} className="m-0 text-base leading-7 text-neutral-600">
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
      className="m-0 rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-5 text-base italic leading-7 text-neutral-700"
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
        className={cn(ALIGN_CLASSES[align], className)}
        data-atom="text-block"
      >
        <p className="m-0 text-base leading-7 text-neutral-600">
          {content || '\u00A0'}
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn('space-y-5', ALIGN_CLASSES[align], className)}
      data-atom="text-block"
    >
      {nodes.map((node, i) => renderNode(node, `tb-${i}`))}
    </div>
  );
};

export default TextBlockAtom;
