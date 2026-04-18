import React, { useMemo } from 'react';
import {
  type BuilderNode,
  type SectionNode,
  type Branding,
  type TypeScaleRatio,
  isSlotItemNode,
  isSectionNode,
  isComponentNode,
} from '@f/page-editor/lib/types';
import {
  ATOM_REGISTRY,
  DEFAULT_ICON_NAME,
  SECTION_REGISTRY,
  getSlotPropName,
  mapBadgeProps as mapSharedBadgeProps,
  mapButtonProps as mapSharedButtonProps,
  mapLinkProps as mapSharedLinkProps,
  type BadgeAtomProps,
  type ButtonAtomProps,
  type DividerAtomProps,
  type IconAtomProps,
  type ImageAtomProps,
  type VideoAtomProps,
  type LinkAtomProps,
  type TextAtomProps,
  BlogPostCardAtom,
  type BlogPostCardAtomProps,
  type BlogPostMetaAtomProps,
} from '@sme-suite/editor-content';
import { buildBlogSectionCards, type BlogSectionPost } from '../lib/blog-section-data';
import { resolvePageNodesForLocale } from '../lib/localized-page-content';
import { StructuredSlotItem } from './StructuredSlotItem';

import { useQuery } from '@tanstack/react-query';
import { orpc } from '@/utils/orpc';

// =============================================================================
// TYPE SCALE COMPUTATION
// =============================================================================

const TYPE_SCALE_RATIOS: Record<TypeScaleRatio, number> = {
  'compact': 1.125,
  'balanced': 1.200,
  'classic': 1.250,
  'distinct': 1.333,
  'bold': 1.414,
};

function computeTypeScale(baseSize: number, ratio: TypeScaleRatio): Record<string, string> {
  const r = TYPE_SCALE_RATIOS[ratio] || 1.250;
  const base = baseSize / 16;

  return {
    'xs': `${(base * 0.75).toFixed(3)}rem`,
    'sm': `${(base * 0.875).toFixed(3)}rem`,
    'base': `${base.toFixed(3)}rem`,
    'lg': `${(base * 1.125).toFixed(3)}rem`,
    'xl': `${(base * r).toFixed(3)}rem`,
    '2xl': `${(base * Math.pow(r, 2)).toFixed(3)}rem`,
    '3xl': `${(base * Math.pow(r, 3)).toFixed(3)}rem`,
    '4xl': `${(base * Math.pow(r, 4)).toFixed(3)}rem`,
    '5xl': `${(base * Math.pow(r, 5)).toFixed(3)}rem`,
    '6xl': `${(base * Math.pow(r, 6)).toFixed(3)}rem`,
    '7xl': `${(base * Math.pow(r, 7)).toFixed(3)}rem`,
  };
}

function isLightColor(hex: string): boolean {
  if (!hex || hex.length < 4) return true;
  try {
    const cleanHex = hex.startsWith('#') ? hex.slice(1) : hex;
    const rgb = parseInt(cleanHex, 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = rgb & 0xff;
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5;
  } catch {
    return true;
  }
}

function deriveForegroundColor(bgHex: string): string {
  return isLightColor(bgHex) ? '#0f172a' : '#ffffff';
}

function deriveMutedColors(bgHex: string): { muted: string; mutedForeground: string } {
  if (isLightColor(bgHex)) {
    return { muted: '#f4f4f5', mutedForeground: '#71717a' };
  }
  return { muted: '#27272a', mutedForeground: '#a1a1aa' };
}

function deriveBorderColor(bgHex: string): string {
  return isLightColor(bgHex) ? '#e4e4e7' : '#3f3f46';
}

// =============================================================================
// CONTEXT
// =============================================================================

const PublicRenderContext = React.createContext<{
  nodes: Record<string, BuilderNode>;
  childrenMap: Record<string, Record<string, string[]>>;
  blogPosts: BlogSectionPost[];
} | null>(null);

function usePublicNode(nodeId: string) {
  const ctx = React.useContext(PublicRenderContext);
  if (!ctx) throw new Error("usePublicNode must be used within PublicPageRenderer");
  return ctx.nodes[nodeId];
}

function usePublicSlotChildren(parentId: string, slotName: string) {
  const ctx = React.useContext(PublicRenderContext);
  if (!ctx) throw new Error("usePublicSlotChildren must be used within PublicPageRenderer");
  return ctx.childrenMap[parentId]?.[slotName] || [];
}

function usePublicBlogPosts() {
  const ctx = React.useContext(PublicRenderContext);
  if (!ctx) throw new Error("usePublicBlogPosts must be used within PublicPageRenderer");
  return ctx.blogPosts;
}

function mapResolvedPropsToAtom(
  componentType: string,
  props: Record<string, unknown>
): Record<string, unknown> {
  const getText = (value: unknown, fallback: string) =>
    typeof value === 'string' && value.trim().length > 0 ? value : fallback;

  switch (componentType) {
    case 'button': {
      return mapSharedButtonProps({
        ...props,
        label: getText(props.label, 'Button'),
      }) as unknown as Record<string, unknown>;
    }
    case 'badge': {
      return mapSharedBadgeProps({
        ...props,
        label: getText(props.label, 'Badge'),
      }) as unknown as Record<string, unknown>;
    }
    case 'link': {
      let href = (props.href as string) || '#';
      if (props.linkType === 'page' && typeof props.pageSlug === 'string' && props.pageSlug.length > 0) {
        href = props.pageSlug === '' ? '/' : `/${props.pageSlug}`;
      }
      return mapSharedLinkProps({
        ...props,
        label: getText(props.label, 'Link'),
        href,
      }) as unknown as Record<string, unknown>;
    }
    case 'text':
      return {
        content: getText(props.label, getText(props.content, 'Text content')),
        as: (props.as as TextAtomProps['as']) || 'paragraph',
        size: props.size as TextAtomProps['size'],
        align: props.align as TextAtomProps['align'],
        pretty: props.pretty as boolean | undefined,
      } satisfies TextAtomProps;
    case 'image':
      return {
        src: (props.src as string) || 'https://via.placeholder.com/400x300',
        alt: getText(props.alt, 'Image'),
        aspectRatio: (props.aspectRatio as ImageAtomProps['aspectRatio']) || '16/9',
        objectFit: (props.objectFit as ImageAtomProps['objectFit']) || 'cover',
        rounded: (props.rounded as ImageAtomProps['rounded']) || 'md',
      mediaId: props.mediaId,
    } satisfies ImageAtomProps & { mediaId?: unknown };
    case 'video':
      return {
        videoSrc: (props.videoSrc as string) || '',
        videoProvider: (props.videoProvider as VideoAtomProps['videoProvider']) || 'self-hosted',
        videoId: (props.videoId as string) || undefined,
        poster: (props.poster as string) || undefined,
        autoplay: (props.autoplay as boolean) || false,
        muted: (props.muted as boolean) || false,
        loop: (props.loop as boolean) || false,
        showControls: (props.controls as boolean) ?? true,
        aspectRatio: (props.aspectRatio as VideoAtomProps['aspectRatio']) || '16/9',
        rounded: (props.rounded as VideoAtomProps['rounded']) || 'md',
        mediaId: props.mediaId as string | undefined,
      } satisfies VideoAtomProps & { mediaId?: string };
    case 'icon':
      return {
        name: (props.iconName as string) || DEFAULT_ICON_NAME,
        size: (props.size as IconAtomProps['size']) || 'md',
        color: (props.color as IconAtomProps['color']) || 'default',
        strokeWidth: (props.strokeWidth as number) ?? 2,
      } satisfies IconAtomProps;
    case 'divider':
      return {
        orientation: (props.orientation as DividerAtomProps['orientation']) || 'horizontal',
        variant: (props.variant as DividerAtomProps['variant']) || 'solid',
        color: (props.color as DividerAtomProps['color']) || 'default',
      } satisfies DividerAtomProps;
    case 'blog-post-card':
      return {
        title: getText(props.title, getText(props.label, 'Blog post title')),
        excerpt: getText(props.excerpt, getText(props.content, 'Short article summary.')),
        category: (props.category as string) || 'News',
        date: (props.date as string) || 'Apr 14, 2026',
        readTime: (props.readTime as string) || '5 min read',
        author: (props.author as string) || 'Editorial Team',
        href: (props.href as string) || '#',
        src: (props.src as string) || '',
        alt: getText(props.alt, 'Blog post image'),
      } satisfies BlogPostCardAtomProps;
    case 'blog-post-meta':
      return {
        category: (props.category as string) || 'News',
        date: (props.date as string) || 'Apr 14, 2026',
        readTime: (props.readTime as string) || '5 min read',
        author: (props.author as string) || 'Editorial Team',
      } satisfies BlogPostMetaAtomProps;
    default:
      return props;
  }
}

// =============================================================================
// IMAGE COMPONENT (Presigned URL support)
// =============================================================================

const PublicImageAtom: React.FC<ImageAtomProps & { mediaId?: string }> = ({
  mediaId,
  src,
  ...rest
}) => {
  const { data: urlData } = useQuery({
    ...orpc.media.requestMediaUrl.queryOptions({
      input: {
        id: mediaId as any,
        options: { width: 1920 }
      },
    }),
    enabled: !!mediaId,
    staleTime: 1000 * 60 * 60,
  });

  const imageSrc = urlData?.url ?? src;
  const ImageAtom = ATOM_REGISTRY.image;
  return <ImageAtom src={imageSrc} {...rest} />;
};

// =============================================================================
// VIDEO COMPONENT (Presigned URL support)
// =============================================================================

const PublicVideoAtom: React.FC<VideoAtomProps & { mediaId?: string }> = ({
  mediaId,
  videoSrc,
  ...rest
}) => {
  const { data: urlData } = useQuery({
    ...orpc.media.requestMediaUrl.queryOptions({
      input: { id: mediaId as any },
    }),
    enabled: !!mediaId,
    staleTime: 1000 * 60 * 60,
  });

  const resolvedSrc = urlData?.url ?? videoSrc;
  const VideoAtom = ATOM_REGISTRY.video;
  return <VideoAtom videoSrc={resolvedSrc} {...rest} />;
};

// =============================================================================
// PUBLIC ATOM RENDERER
// =============================================================================

interface PublicAtomRendererProps {
  nodeId: string;
  slotOrientation?: 'vertical' | 'horizontal';
}

const PublicAtomRenderer: React.FC<PublicAtomRendererProps> = ({ nodeId, slotOrientation = 'vertical' }) => {
  const node = usePublicNode(nodeId);

  if (!node || !isComponentNode(node)) return null;

  const AtomComponent = ATOM_REGISTRY[node.componentType as keyof typeof ATOM_REGISTRY];
  const atomProps = mapResolvedPropsToAtom(node.componentType, node.props as Record<string, unknown>);

  if (node.componentType === 'image') {
    return (
      <div className={slotOrientation === 'vertical' ? 'w-full' : 'inline-block'}>
        <PublicImageAtom {...(atomProps as any)} />
      </div>
    )
  }

  if (node.componentType === 'video') {
    return (
      <div className={slotOrientation === 'vertical' ? 'w-full' : 'inline-block'}>
        <PublicVideoAtom {...(atomProps as any)} />
      </div>
    )
  }

  if (!AtomComponent) return null;

  return (
    <div className={slotOrientation === 'vertical' ? 'w-full' : 'inline-block'}>
      {React.createElement(
        AtomComponent as React.ComponentType<Record<string, unknown>>,
        atomProps as Record<string, unknown>
      )}
    </div>
  );
};

// =============================================================================
// PUBLIC SLOT RENDERER
// =============================================================================

interface PublicSlotRendererProps {
  parentId: string;
  slotName: string;
}

const SLOT_ORIENTATIONS: Record<string, 'vertical' | 'horizontal'> = {
  body: 'vertical',
  header: 'vertical',
  actions: 'horizontal',
  social: 'horizontal',
  items: 'horizontal',
  links: 'horizontal',
  media: 'horizontal',
};

const PublicSlotRenderer: React.FC<PublicSlotRendererProps> = ({ parentId, slotName }) => {
  const childIds = usePublicSlotChildren(parentId, slotName);
  const orientation = SLOT_ORIENTATIONS[slotName] || 'vertical';

  if (childIds.length === 0) return null;

  return (
    <>
      {childIds.map(childId => (
        <PublicNodeRenderer key={childId} nodeId={childId} slotOrientation={orientation} />
      ))}
    </>
  );
};

// =============================================================================
// PUBLIC NODE RENDERER (Dispatcher)
// =============================================================================

const PublicNodeRenderer: React.FC<{ nodeId: string; slotOrientation: 'vertical' | 'horizontal' }> = ({ nodeId, slotOrientation }) => {
  const node = usePublicNode(nodeId);

  if (!node) return null;

  if (isSectionNode(node)) {
    return <PublicSectionRenderer nodeId={nodeId} />;
  }

  if (isSlotItemNode(node)) {
    return <PublicSlotItemRenderer nodeId={nodeId} />;
  }

  if (isComponentNode(node)) {
    return <PublicAtomRenderer nodeId={nodeId} slotOrientation={slotOrientation} />;
  }

  return null;
};

const PublicSlotItemRenderer: React.FC<{ nodeId: string }> = ({ nodeId }) => {
  const node = usePublicNode(nodeId);
  const parentNode = usePublicNode(node?.parentId ?? '');

  if (!node || !isSlotItemNode(node) || !parentNode || !isSectionNode(parentNode)) {
    return null;
  }

  const childIds = node.slots.content ?? [];

  return (
    <StructuredSlotItem itemType={node.itemType} sectionVariantId={parentNode.variantId}>
      {childIds.map((childId) => (
        <PublicNodeRenderer key={childId} nodeId={childId} slotOrientation="vertical" />
      ))}
    </StructuredSlotItem>
  );
};

// =============================================================================
// PUBLIC SECTION RENDERER
// =============================================================================

const PublicSectionRenderer: React.FC<{ nodeId: string }> = ({ nodeId }) => {
  const node = usePublicNode(nodeId);
  const blogPosts = usePublicBlogPosts();

  if (!node || !isSectionNode(node)) return null;
  const section = node as SectionNode;

  const SectionComponent = SECTION_REGISTRY[section.variantId as keyof typeof SECTION_REGISTRY];
  if (!SectionComponent) return null;

  // Resolve slots
  const slotNames = Object.keys(section.slots);
  const resolvedSlots: Record<string, React.ReactNode> = {};

  for (const slotName of slotNames) {
    resolvedSlots[slotName] = (
      <PublicSlotRenderer parentId={nodeId} slotName={slotName} />
    );
  }

  const sectionSlots = section.sectionType === 'blog'
    ? (() => {
        const cards = buildBlogSectionCards(blogPosts, {
          includeDrafts: false,
          showStatus: false,
          variantId: section.variantId,
        });

        const nextSlots = { ...resolvedSlots };

        if (section.variantId === 'blog-featured') {
          nextSlots.featured = cards.featured ? (
            <div className="w-full">
              <BlogPostCardAtom {...cards.featured} />
            </div>
          ) : (
            <div className="rounded-[calc(var(--radius-theme)*2)] border border-dashed border-theme-border/60 bg-theme-muted/20 px-5 py-6 text-sm text-theme-muted-foreground">
              No blog posts yet.
            </div>
          );
        }

        nextSlots.items =
          cards.items.length > 0 ? (
            <>
              {cards.items.map((card, index) => (
                <div key={`${card.href ?? card.title}-${index}`} className="w-full">
                  <BlogPostCardAtom {...card} />
                </div>
              ))}
            </>
          ) : section.variantId === 'blog-featured' && cards.featured ? null : (
            <div className="rounded-[calc(var(--radius-theme)*2)] border border-dashed border-theme-border/60 bg-theme-muted/20 px-5 py-6 text-sm text-theme-muted-foreground">
              No blog posts yet.
            </div>
          );

        return nextSlots;
      })()
    : resolvedSlots;

  return (
    <div id={section.settings.htmlId as string | undefined}>
      <SectionComponent
        {...Object.fromEntries(
          Object.entries(sectionSlots).map(([slotName, slot]) => [getSlotPropName(slotName), slot])
        )}
        {...section.settings}
      />
    </div>
  );
};

// =============================================================================
// PUBLIC PAGE RENDERER (Root)
// =============================================================================

export interface PublicPageRendererProps {
  projectId: string;
  locale?: string;
  fallbackLocale?: string;
  content: {
    rootOrder: string[];
    nodes: Record<string, BuilderNode>;
  };
  branding: Branding;
}

export const PublicPageRenderer: React.FC<PublicPageRendererProps> = ({
  projectId,
  locale = 'en',
  fallbackLocale = 'en',
  content,
  branding,
}) => {
  const rootOrder = content.rootOrder;
  const nodes = useMemo(
    () => resolvePageNodesForLocale(content.nodes, locale, fallbackLocale),
    [content.nodes, locale, fallbackLocale]
  );
  const { data: blogPosts = [] } = useQuery(
    orpc.blog.getAll.queryOptions({
      input: { projectId },
    })
  );

  // Pre-compute children map for O(1) slot lookups
  const childrenMap = useMemo(() => {
    const map: Record<string, Record<string, string[]>> = {};

    // Initialize map for all sections
    Object.values(nodes).forEach(node => {
      if (isSectionNode(node)) {
        map[node.id] = node.slots;
      }
    });

    return map;
  }, [nodes]);

  // Apply branding CSS variables
  const style = useMemo(() => {
    // Derive additional colors
    const primaryFg = deriveForegroundColor(branding.colors.primary);
    const secondaryFg = deriveForegroundColor(branding.colors.secondary);
    const accentFg = deriveForegroundColor(branding.colors.accent);
    const { muted, mutedForeground } = deriveMutedColors(branding.colors.background);
    const border = deriveBorderColor(branding.colors.background);

    // Compute type scale
    const typeScale = computeTypeScale(
      branding.typography.baseSize,
      branding.typography.typeScale || 'major-third'
    );

    return {
      '--color-theme-primary-raw': branding.colors.primary,
      '--color-theme-secondary-raw': branding.colors.secondary,
      '--color-theme-accent-raw': branding.colors.accent,
      '--color-theme-background-raw': branding.colors.background,
      '--color-theme-foreground-raw': branding.colors.foreground,
      // Derived colors
      '--color-theme-primary-foreground-raw': primaryFg,
      '--color-theme-secondary-foreground-raw': secondaryFg,
      '--color-theme-accent-foreground-raw': accentFg,
      '--color-theme-muted-raw': muted,
      '--color-theme-muted-foreground-raw': mutedForeground,
      '--color-theme-border-raw': border,

      '--radius-theme': branding.borderRadius,
      '--button-style-theme': branding.buttonStyle,
      '--font-theme-heading': `"${branding.typography.headingFont}", system-ui, sans-serif`,
      '--font-theme-body': `"${branding.typography.bodyFont}", system-ui, sans-serif`,
      '--spacing-theme-container': branding.spacing.containerPadding,
      '--spacing-theme-section': branding.spacing.sectionGap,

      // Type scale
      '--text-theme-xs': typeScale['xs'],
      '--text-theme-sm': typeScale['sm'],
      '--text-theme-base': typeScale['base'],
      '--text-theme-lg': typeScale['lg'],
      '--text-theme-xl': typeScale['xl'],
      '--text-theme-2xl': typeScale['2xl'],
      '--text-theme-3xl': typeScale['3xl'],
      '--text-theme-4xl': typeScale['4xl'],
      '--text-theme-5xl': typeScale['5xl'],
      '--text-theme-6xl': typeScale['6xl'],
      '--text-theme-7xl': typeScale['7xl'],
    } as React.CSSProperties;
  }, [branding]);

  return (
    <PublicRenderContext.Provider value={{ nodes, childrenMap, blogPosts }}>
      <div
        className="min-h-screen bg-[var(--color-theme-background-raw)] text-[var(--color-theme-foreground-raw)] font-sans"
        style={style}
        data-button-style={branding.buttonStyle}
      >
        {rootOrder.map(sectionId => (
          <PublicSectionRenderer key={sectionId} nodeId={sectionId} />
        ))}
      </div>
    </PublicRenderContext.Provider>
  );
};
