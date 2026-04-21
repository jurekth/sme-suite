/**
 * Page Content Renderer
 * 
 * This module renders page content from the database using the
 * @sme-suite/editor-content components. It converts the JSON structure
 * stored in the database into React components and renders them to HTML.
 */

import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  type SectionNode,
  type ComponentNode,
  type BuilderNode,
  type Branding,
  isSectionNode,
  isComponentNode,
  isSlotItemNode,
  ATOM_REGISTRY,
  SECTION_REGISTRY,
  // Rendering utilities from shared package
  mapPropsToAtom,
  getSlotPropName,
  generateThemeStylesheet,
  DEFAULT_BRANDING,
} from '@sme-suite/editor-content';
import { getPresetUrl } from '@sme-suite/media';

type SectionVariantId = keyof typeof SECTION_REGISTRY;

/**
 * The structure stored in the database for page content.
 * Uses normalized (flat) storage with rootOrder for section ordering.
 */
export interface PageContent {
  /** Ordered array of root-level section IDs */
  rootOrder: string[];
  /** Normalized node storage - all nodes keyed by ID */
  nodes: Record<string, BuilderNode>;
}

/**
 * Map of mediaId -> resolved image URL
 */
export type MediaUrlMap = Record<string, string>;

/**
 * Collects all mediaIds from the page content.
 * Used to prefetch media URLs before rendering.
 */
export function collectMediaIds(content: PageContent): string[] {
  const mediaIds: string[] = [];

  for (const node of Object.values(content.nodes)) {
    if (isComponentNode(node) && node.componentType === 'image') {
      const mediaId = node.props.mediaId as string | undefined;
      if (mediaId && !mediaIds.includes(mediaId)) {
        mediaIds.push(mediaId);
      }
    }
  }

  return mediaIds;
}

/**
 * Generates imgproxy URLs from s3Keys.
 * 
 * @param mediaRecords - Array of { id, s3Key } from database
 * @returns Map of mediaId -> imgproxy URL
 */
export function generateMediaUrls(
  mediaRecords: Array<{ id: string; s3Key: string }>
): MediaUrlMap {
  const urlMap: MediaUrlMap = {};

  for (const record of mediaRecords) {
    // Generate full-size imgproxy URL
    const url = getPresetUrl(record.s3Key, 'full');
    if (url) {
      urlMap[record.id] = url;
    }
  }

  return urlMap;
}

/**
 * Renders a single atom/component to React element
 */
function renderAtom(
  node: ComponentNode,
  mediaUrls: MediaUrlMap
): React.ReactElement | null {
  const AtomComponent = ATOM_REGISTRY[node.componentType];

  if (!AtomComponent) {
    console.warn(`Unknown atom type: ${node.componentType}`);
    return null;
  }

  // Use shared prop mapper
  const props = mapPropsToAtom(node.componentType, node.props);

  // Resolve image URLs for image components
  if (node.componentType === 'image') {
    const mediaId = node.props.mediaId as string | undefined;
    if (mediaId && mediaUrls[mediaId]) {
      // Override src with resolved imgproxy URL
      (props as Record<string, unknown>).src = mediaUrls[mediaId];
    }
  }

  return React.createElement(AtomComponent as React.ComponentType<Record<string, unknown>>, { ...props, key: node.id });
}

/**
 * Renders all components in a slot to React elements
 */
function renderSlotComponents(
  slotNodeIds: string[],
  nodes: Record<string, BuilderNode>,
  mediaUrls: MediaUrlMap
): React.ReactNode[] {
  const elements: React.ReactNode[] = [];

  for (const nodeId of slotNodeIds) {
    const node = nodes[nodeId];
    if (!node) continue;

    if (isComponentNode(node)) {
      const rendered = renderAtom(node, mediaUrls);
      if (rendered) {
        elements.push(rendered);
      }
    } else if (isSlotItemNode(node)) {
      const childElements = renderSlotComponents(node.slots.content ?? [], nodes, mediaUrls);
      if (childElements.length > 0) {
        elements.push(React.createElement('div', { key: node.id }, ...childElements));
      }
    }
  }

  return elements;
}

/**
 * Renders a section with its slot components
 */
function renderSection(
  node: SectionNode,
  nodes: Record<string, BuilderNode>,
  mediaUrls: MediaUrlMap
): React.ReactElement | null {
  const SectionComponent = SECTION_REGISTRY[node.variantId as SectionVariantId];

  if (!SectionComponent) {
    console.warn(`Unknown section variant: ${node.variantId}`);
    return null;
  }

  // Build slot props from the section's slots using shared mapper
  const slotProps: Record<string, React.ReactNode> = {};

  for (const [slotName, nodeIds] of Object.entries(node.slots)) {
    const slotElements = renderSlotComponents(nodeIds, nodes, mediaUrls);
    if (slotElements.length > 0) {
      const propName = getSlotPropName(slotName);
      slotProps[propName] = React.createElement(React.Fragment, { key: slotName }, ...slotElements);
    }
  }

  // Merge section settings with slot props
  const props = {
    key: node.id,
    ...node.settings,
    ...slotProps,
  };

  return React.createElement(SectionComponent as React.ComponentType<Record<string, unknown>>, props);
}

/**
 * Renders the full page content from the normalized structure
 */
function renderPageContent(
  content: PageContent,
  mediaUrls: MediaUrlMap
): React.ReactElement {
  const { rootOrder, nodes } = content;

  // Render sections in order specified by rootOrder
  const sections = rootOrder
    .map((sectionId) => {
      const node = nodes[sectionId];
      if (node && isSectionNode(node)) {
        return renderSection(node, nodes, mediaUrls);
      }
      return null;
    })
    .filter((el): el is React.ReactElement => el !== null);

  return React.createElement(React.Fragment, null, ...sections);
}

/**
 * Full page component with HTML structure
 */
interface PageProps {
  title: string;
  content: PageContent;
  mediaUrls: MediaUrlMap;
  styles?: string;
  /** Whether to include hydration script for interactivity */
  hydrate?: boolean;
}

function Page({ title, content, mediaUrls, styles, hydrate = true }: PageProps): React.ReactElement {
  // Serialize page data for client-side hydration
  const pageData = JSON.stringify({
    content,
    mediaUrls,
  });

  return React.createElement('html', { lang: 'en' },
    React.createElement('head', null,
      React.createElement('meta', { charSet: 'utf-8' }),
      React.createElement('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' }),
      React.createElement('title', null, title),
      React.createElement('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Geist:wght@100..900&display=swap' }),
      React.createElement('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&display=swap' }),
      React.createElement('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Instrument+Sans:ital,wght@0,400..700;1,400..700&family=Instrument+Serif:ital@0;1&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Lato:ital,wght@0,100;0,300;0,400;0,700;0,900;1,100;1,300;1,400;1,700;1,900&family=Merriweather:ital,opsz,wght@0,18..144,300..900;1,18..144,300..900&family=Nunito+Sans:ital,opsz,wght@0,6..12,200..1000;1,6..12,200..1000&family=Oswald:wght@200..700&family=Outfit:wght@100..900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&family=Source+Sans+3:ital,wght@0,200..900;1,200..900&family=Space+Grotesk:wght@300..700&family=Syne:wght@400..800&display=swap' }),
      React.createElement('script', { crossorigin: true, src: 'https://unpkg.com/react@19.2.3/umd/react.development.js' }),
      React.createElement('script', { crossorigin: true, src: 'https://unpkg.com/react-dom@19.2.3/umd/react-dom.development.js' }),

      // Include Tailwind CDN for now (in production, you'd build CSS)
      React.createElement('link', { rel: 'stylesheet', href: '/_assets/global.v1.css' }),
      styles && React.createElement('style', { dangerouslySetInnerHTML: { __html: styles } }),
    ),
    React.createElement('body', { className: 'min-h-screen bg-theme-background text-theme-foreground' },
      // Hydration root - wraps all rendered content
      React.createElement('div', { id: '__APP__' },
        renderPageContent(content, mediaUrls)
      ),
      // Embed page data for hydration
      hydrate && React.createElement('script', {
        id: '__PAGE_DATA__',
        type: 'application/json',
        dangerouslySetInnerHTML: { __html: pageData },
      }),
      // Hydration script
      hydrate && React.createElement('script', {
        type: 'module',
        src: '/_assets/client.js',
      }),
    )
  );
}

/**
 * Renders a page to HTML string
 * 
 * @param options.title - Page title
 * @param options.content - Page content (nodes and rootOrder)
 * @param options.branding - Theme/branding settings
 * @param options.mediaUrls - Pre-resolved media URLs (mediaId -> URL)
 * @param options.hydrate - Whether to include hydration script (default: true)
 */
export function renderPageToHtml(options: {
  title: string;
  content: PageContent;
  branding?: Branding;
  mediaUrls?: MediaUrlMap;
  hydrate?: boolean;
}): string {
  // Use provided branding or fall back to defaults
  const branding = options.branding || DEFAULT_BRANDING;
  const mediaUrls = options.mediaUrls || {};

  // Generate theme stylesheet using shared utility
  const styles = generateThemeStylesheet(branding);

  const element = React.createElement(Page, {
    title: options.title,
    content: options.content,
    mediaUrls,
    styles,
    hydrate: options.hydrate ?? true,
  });

  const html = renderToString(element);
  return `<!DOCTYPE html>${html}`;
}