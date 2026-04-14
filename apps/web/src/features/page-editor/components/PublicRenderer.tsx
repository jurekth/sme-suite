import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import {
  type BuilderNode,
  type SectionNode,
  type ComponentNode,
  type Branding,
  type TypeScaleRatio,
  isSectionNode,
  isComponentNode,
} from '@f/page-editor/lib/types';
import {
  ATOM_REGISTRY,
  SECTION_REGISTRY,
  getSlotPropName,
  type BadgeAtomProps,
  type ButtonAtomProps,
  type DividerAtomProps,
  type IconAtomProps,
  type ImageAtomProps,
  type LinkAtomProps,
  type TextAtomProps,
  type BlogPostCardAtomProps,
  type BlogPostMetaAtomProps,
} from '@sme-suite/editor-content';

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

// =============================================================================
// HELPER: Map Props
// =============================================================================

function mapPropsToAtom(
  componentType: ComponentNode['componentType'],
  props: ComponentNode['props']
): Record<string, unknown> {
  // Reuse the logic from SectionRenderer, simplified (copied here for independence)
  switch (componentType) {
    case 'button': {
      const buttonVariant = props.variant as ButtonAtomProps['variant'];
      const buttonSize = (props.size === 'sm' || props.size === 'md' || props.size === 'lg') ? props.size : 'md';
      return {
        label: props.label || 'Button',
        variant: buttonVariant || 'primary',
        size: buttonSize,
      } satisfies ButtonAtomProps;
    }
    case 'badge': {
      const badgeSize = (props.size === 'sm' || props.size === 'md' || props.size === 'lg') ? props.size : 'md';
      return {
        label: props.label || 'Badge',
        variant: props.variant === 'secondary' ? 'secondary' :
          props.variant === 'outline' ? 'outline' : 'primary',
        size: badgeSize,
      } satisfies BadgeAtomProps;
    }
    case 'link': {
      const linkSize = (props.size === 'sm' || props.size === 'md' || props.size === 'lg') ? props.size : 'md';
      return {
        label: props.label || 'Link',
        href: props.href || '#',
        variant: props.variant === 'primary' ? 'primary' : 'default',
        size: linkSize,
      } satisfies LinkAtomProps;
    }
    case 'text':
      return {
        content: (props.label as string) || (props.content as string) || 'Text content',
        as: (props.as as TextAtomProps['as']) || 'paragraph',
        size: props.size as TextAtomProps['size'],
        align: props.align as TextAtomProps['align'],
        pretty: props.pretty as boolean | undefined,
      } satisfies TextAtomProps;
    case 'image':
      return {
        src: props.src || 'https://via.placeholder.com/400x300',
        alt: props.alt || 'Image',
        aspectRatio: (props.aspectRatio as ImageAtomProps['aspectRatio']) || '16/9',
        objectFit: (props.objectFit as ImageAtomProps['objectFit']) || 'cover',
        rounded: (props.rounded as ImageAtomProps['rounded']) || 'md',
        mediaId: props.mediaId,
      } satisfies ImageAtomProps & { mediaId?: unknown };
    case 'icon':
      return {
        name: props.iconName || 'Star',
        size: (props.size as IconAtomProps['size']) || 'md',
        color: (props.color as IconAtomProps['color']) || 'default',
      } satisfies IconAtomProps;
    case 'divider':
      return {
        orientation: (props.orientation as DividerAtomProps['orientation']) || 'horizontal',
        variant: (props.variant as DividerAtomProps['variant']) || 'solid',
        color: (props.color as DividerAtomProps['color']) || 'default',
      } satisfies DividerAtomProps;
    case 'blog-post-card':
      return {
        title: (props.title as string) || (props.label as string) || 'Blog post title',
        excerpt: (props.excerpt as string) || (props.content as string) || 'Short article summary.',
        category: (props.category as string) || 'News',
        date: (props.date as string) || 'Apr 14, 2026',
        readTime: (props.readTime as string) || '5 min read',
        author: (props.author as string) || 'Editorial Team',
        href: (props.href as string) || '#',
        src: (props.src as string) || '',
        alt: (props.alt as string) || 'Blog post image',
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
        options: { width: 1920 } // Load high quality for public view
      },
    }),
    enabled: !!mediaId,
    staleTime: 1000 * 60 * 60, // 1 hour
  });

  const imageSrc = urlData?.url ?? src;
  const ImageAtom = ATOM_REGISTRY.image;
  return <ImageAtom src={imageSrc} {...rest} />;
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
  const atomProps = mapPropsToAtom(node.componentType, node.props);

  if (node.componentType === 'image') {
    return (
      <div className={slotOrientation === 'vertical' ? 'w-full' : 'inline-block'}>
        <PublicImageAtom {...(atomProps as any)} />
      </div>
    )
  }

  if (!AtomComponent) return null;

  return (
    <div className={slotOrientation === 'vertical' ? 'w-full' : 'inline-block'}>
      {React.createElement(
        AtomComponent as React.ComponentType<Record<string, unknown>>,
        atomProps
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

  if (isComponentNode(node)) {
    return <PublicAtomRenderer nodeId={nodeId} slotOrientation={slotOrientation} />;
  }

  return null;
};

// =============================================================================
// PUBLIC SECTION RENDERER
// =============================================================================

const PublicSectionRenderer: React.FC<{ nodeId: string }> = ({ nodeId }) => {
  const node = usePublicNode(nodeId);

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

  return (
    <div id={section.settings.htmlId as string | undefined}>
      <SectionComponent
        {...Object.fromEntries(
          Object.entries(resolvedSlots).map(([slotName, slot]) => [getSlotPropName(slotName), slot])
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
  content: {
    rootOrder: string[];
    nodes: Record<string, BuilderNode>;
  };
  branding: Branding;
}

export const PublicPageRenderer: React.FC<PublicPageRendererProps> = ({ content, branding }) => {
  const { rootOrder, nodes } = content;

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
    <PublicRenderContext.Provider value={{ nodes, childrenMap }}>
      <div
        className="min-h-screen bg-[var(--color-theme-background-raw)] text-[var(--color-theme-foreground-raw)] font-sans"
        style={style}
      >
        {rootOrder.map(sectionId => (
          <PublicSectionRenderer key={sectionId} nodeId={sectionId} />
        ))}
      </div>
    </PublicRenderContext.Provider>
  );
};
