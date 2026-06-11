import { Fragment } from 'react';

import { cn } from '../utils/cn';
import type {
  RichTextBlock,
  RichTextDocument,
  RichTextInlineNode,
  RichTextTextNode,
} from './model';
import { sanitizeRichTextUrl } from './url';

function TextNodeContent({ node }: { node: RichTextTextNode }) {
  const marks = node.marks ?? [];
  let content: React.ReactNode = node.text;

  if (marks.includes('code')) {
    content = (
      <code className="rounded-theme-sm bg-theme-muted px-1.5 py-0.5 font-mono text-[0.9em]">
        {content}
      </code>
    );
  }
  if (marks.includes('bold')) content = <strong className="font-semibold">{content}</strong>;
  if (marks.includes('italic')) content = <em>{content}</em>;
  if (marks.includes('underline')) content = <u>{content}</u>;
  if (marks.includes('strikethrough')) content = <s>{content}</s>;

  return <>{content}</>;
}

function InlineNodes({ nodes }: { nodes: readonly RichTextInlineNode[] }) {
  return (
    <>
      {nodes.map((node, index) => {
        if (node.type === 'link') {
          const href = sanitizeRichTextUrl(node.url);
          const children = node.children.map((child, childIndex) => (
            <TextNodeContent key={childIndex} node={child} />
          ));

          if (!href) {
            return <Fragment key={index}>{children}</Fragment>;
          }

          return (
            <a
              key={index}
              href={href}
              rel="noopener"
              className="text-theme-primary underline underline-offset-2 hover:opacity-80"
            >
              {children}
            </a>
          );
        }

        return <TextNodeContent key={index} node={node} />;
      })}
    </>
  );
}

function BlockContent({ block }: { block: RichTextBlock }) {
  switch (block.type) {
    case 'paragraph':
      if (block.children.length === 0) {
        return <p aria-hidden="true">{' '}</p>;
      }
      return (
        <p className="leading-relaxed whitespace-pre-line">
          <InlineNodes nodes={block.children} />
        </p>
      );
    case 'heading':
      if (block.level === 2) {
        return (
          <h2 className="mt-4 font-theme-display text-3xl font-medium tracking-tight text-balance">
            <InlineNodes nodes={block.children} />
          </h2>
        );
      }
      return (
        <h3 className="mt-2 font-theme-display text-2xl font-medium tracking-tight text-balance">
          <InlineNodes nodes={block.children} />
        </h3>
      );
    case 'quote':
      return (
        <blockquote className="border-l-2 border-theme-border pl-5 text-theme-muted-foreground italic leading-relaxed">
          <InlineNodes nodes={block.children} />
        </blockquote>
      );
    case 'list': {
      const items = block.items.map((item, index) => (
        <li key={index} className="leading-relaxed">
          <InlineNodes nodes={item} />
        </li>
      ));

      if (block.listType === 'ordered') {
        return <ol className="flex list-decimal flex-col gap-2 pl-6">{items}</ol>;
      }
      return <ul className="flex list-disc flex-col gap-2 pl-6">{items}</ul>;
    }
    case 'divider':
      return <hr className="my-4 border-theme-border" />;
  }
}

export interface RichTextContentProps {
  document: RichTextDocument;
  className?: string;
}

/**
 * Pure rich text renderer. Uses theme-aware utilities so output follows the
 * project's Branding in both the SSR renderer and in-app previews. Must stay
 * free of editor and builder dependencies.
 */
export function RichTextContent({ document, className }: RichTextContentProps) {
  return (
    <div className={cn('flex flex-col gap-5 font-theme-body text-theme-foreground', className)}>
      {document.blocks.map((block, index) => (
        <BlockContent key={index} block={block} />
      ))}
    </div>
  );
}
