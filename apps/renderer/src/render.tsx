import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  type Branding,
  type BuilderNode,
  type SectionNode,
  type AtomNode,
  type CardsAtomProps,
  type TestimonialsAtomProps,
  type RepeatableItem,
  type RepeatableImageValue,
  isSectionNode,
  isAtomNode,
  ATOM_REGISTRY,
  CardsAtom,
  ImageAtom,
  TestimonialsAtom,
  VideoAtom,
  getRegistryEntry,
  getSlotDefinitions,
  getSlotPropName,
  normalizeCardsAtomProps,
  normalizeTestimonialsAtomProps,
  generateThemeVariables,
  generateThemeStylesheet,
  DEFAULT_BRANDING,
  mergeBrandingWithDefaults,
} from '@sme-suite/editor-content';
import { getPresetUrl } from '@sme-suite/media';

export interface PageContent {
  rootOrder: string[];
  nodes: Record<string, BuilderNode>;
}

export type MediaUrlMap = Record<string, string>;

export function collectMediaIds(content: PageContent): string[] {
  const mediaIds = new Set<string>();

  for (const node of Object.values(content.nodes)) {
    if (!isAtomNode(node)) continue;
    const p = node.props as Record<string, unknown>;

    if (node.atomType === 'image') {
      const mediaId = p.mediaId as string | undefined;
      if (mediaId) mediaIds.add(mediaId);
    }
    if (node.atomType === 'video') {
      const mediaId = p.mediaId as string | undefined;
      const posterMediaId = p.posterMediaId as string | undefined;
      if (mediaId) mediaIds.add(mediaId);
      if (posterMediaId) mediaIds.add(posterMediaId);
    }
    if (node.atomType === 'cards' || node.atomType === 'testimonials') {
      const items = (p.items as Array<Record<string, unknown>>) ?? [];
      for (const item of items) {
        const values = item.values as Record<string, unknown> | undefined;
        if (!values) continue;
        for (const value of Object.values(values)) {
          if (value && typeof value === 'object' && 'mediaId' in value) {
            const mediaId = (value as Record<string, unknown>).mediaId as string | undefined;
            if (mediaId) mediaIds.add(mediaId);
          }
        }
      }
    }
  }

  return Array.from(mediaIds);
}

export function generateMediaUrls(
  mediaRecords: Array<{ id: string; s3Key: string }>,
): MediaUrlMap {
  const urlMap: MediaUrlMap = {};

  for (const record of mediaRecords) {
    const url = getPresetUrl(record.s3Key, 'full');
    if (url) {
      urlMap[record.id] = url;
    }
  }

  return urlMap;
}

function SsrAtomRenderer({
  node,
  mediaUrls,
}: {
  node: AtomNode;
  mediaUrls: MediaUrlMap;
}): React.ReactElement | null {
  const p = node.props as Record<string, unknown>;

  if (node.atomType === 'image') {
    const mediaId = p.mediaId as string | undefined;
    if (mediaId && mediaUrls[mediaId]) p.mediaUrl = mediaUrls[mediaId];
    return React.createElement(ImageAtom, { ...(p as any), key: node.id });
  }

  if (node.atomType === 'video') {
    const mediaId = p.mediaId as string | undefined;
    const posterMediaId = p.posterMediaId as string | undefined;
    if (mediaId && mediaUrls[mediaId]) p.mediaUrl = mediaUrls[mediaId];
    if (posterMediaId && mediaUrls[posterMediaId]) p.posterUrl = mediaUrls[posterMediaId];
    return React.createElement(VideoAtom, { ...(p as any), key: node.id });
  }

  if (node.atomType === 'cards') {
    const normalized = normalizeCardsAtomProps(node.props as CardsAtomProps);
    const renderField = createSsrRepeatableFieldRenderer(mediaUrls);
    return React.createElement(CardsAtom, {
      ...(node.props as any),
      key: node.id,
      fields: normalized.fields,
      items: normalized.items as RepeatableItem<typeof normalized.fields>[],
      renderField,
    });
  }

  if (node.atomType === 'testimonials') {
    const normalized = normalizeTestimonialsAtomProps(node.props as TestimonialsAtomProps);
    const renderField = createSsrRepeatableFieldRenderer(mediaUrls);
    return React.createElement(TestimonialsAtom, {
      ...(node.props as any),
      key: node.id,
      fields: normalized.fields,
      items: normalized.items as RepeatableItem<typeof normalized.fields>[],
      renderField,
    });
  }

  const AtomComponent = ATOM_REGISTRY[node.atomType];
  if (!AtomComponent) return null;

  return React.createElement(AtomComponent as React.ComponentType<Record<string, unknown>>, {
    ...node.props,
    key: node.id,
  });
}

function createSsrRepeatableFieldRenderer(mediaUrls: MediaUrlMap) {
  return ({ field, value }: { field: any; value: any }) => {
    if (field.atomType !== 'image') return undefined;

    const imageValue = value as RepeatableImageValue | undefined;
    const mediaId = imageValue?.mediaId;
    const resolvedMediaUrl = mediaId && mediaUrls[mediaId]
      ? mediaUrls[mediaId]
      : imageValue?.mediaUrl;

    return React.createElement(ImageAtom, {
      ...(field.sharedProps as any),
      mediaId,
      mediaUrl: resolvedMediaUrl,
      alt: imageValue?.alt ?? '',
      caption: imageValue?.caption,
    });
  };
}

function SsrSlotRenderer({
  nodeIds,
  nodes,
  mediaUrls,
}: {
  nodeIds: string[];
  nodes: Record<string, BuilderNode>;
  mediaUrls: MediaUrlMap;
}): React.ReactElement {
  return React.createElement(
    React.Fragment,
    null,
    ...nodeIds
      .map((id) => {
        const node = nodes[id];
        if (!node) return null;
        if (isAtomNode(node)) {
          return React.createElement(SsrAtomRenderer, {
            node,
            mediaUrls,
            key: node.id,
          });
        }
        return null;
      })
      .filter(Boolean),
  );
}

function SsrSectionRenderer({
  node,
  nodes,
  mediaUrls,
}: {
  node: SectionNode;
  nodes: Record<string, BuilderNode>;
  mediaUrls: MediaUrlMap;
}): React.ReactElement | null {
  const entry = getRegistryEntry(node.variantId);
  if (!entry) return null;

  const SectionComponent = entry.component;
  const slotDefinitions = getSlotDefinitions(node.variantId);
  const slotNames =
    slotDefinitions.length > 0
      ? slotDefinitions.map((s) => s.name)
      : Object.keys(node.slots);

  const slotProps: Record<string, React.ReactNode> = {};
  for (const slotName of slotNames) {
    slotProps[getSlotPropName(slotName)] = React.createElement(SsrSlotRenderer, {
      nodeIds: node.slots[slotName] ?? [],
      nodes,
      mediaUrls,
      key: slotName,
    });
  }

  return React.createElement(
    SectionComponent as React.ComponentType<Record<string, unknown>>,
    {
      ...node.props,
      ...slotProps,
      key: node.id,
    },
  );
}

function SsrPageContent({
  content,
  mediaUrls,
}: {
  content: PageContent;
  mediaUrls: MediaUrlMap;
}): React.ReactElement {
  const sections = content.rootOrder
    .map((sectionId) => {
      const node = content.nodes[sectionId];
      if (node && isSectionNode(node)) {
        return React.createElement(SsrSectionRenderer, {
          node,
          nodes: content.nodes,
          mediaUrls,
          key: node.id,
        });
      }
      return null;
    })
    .filter(Boolean);

  return React.createElement('main', null, ...sections);
}

function SsrNodeTree({
  document,
  mediaUrls,
}: {
  document: PageContent;
  mediaUrls: MediaUrlMap;
}): React.ReactElement {
  const elements = document.rootOrder
    .map((nodeId) => {
      const node = document.nodes[nodeId];
      if (!node) return null;
      if (isSectionNode(node)) {
        return React.createElement(SsrSectionRenderer, {
          node,
          nodes: document.nodes,
          mediaUrls,
          key: node.id,
        });
      }
      return null;
    })
    .filter(Boolean);

  return React.createElement(React.Fragment, null, ...elements);
}

export function renderPageToHtml(options: {
  title: string;
  content: PageContent;
  header?: PageContent | null;
  footer?: PageContent | null;
  branding?: Branding;
  mediaUrls?: MediaUrlMap;
}): string {
  const branding = mergeBrandingWithDefaults((options.branding || DEFAULT_BRANDING) as unknown as Record<string, unknown>);
  const mediaUrls = options.mediaUrls || {};
  const styles = generateThemeStylesheet(branding);
  const themeVars = generateThemeVariables(branding);
  const hasHeaderOrFooter = options.header || options.footer;

  const bodyContent = hasHeaderOrFooter
    ? React.createElement(
      'div',
      {
        style: themeVars,
        className: 'min-h-screen bg-theme-background font-theme-body text-theme-foreground',
      },
      options.header &&
      React.createElement(SsrNodeTree, {
        document: options.header,
        mediaUrls,
      }),
      React.createElement(SsrPageContent, { content: options.content, mediaUrls }),
      options.footer &&
      React.createElement(SsrNodeTree, {
        document: options.footer,
        mediaUrls,
      }),
    )
    : React.createElement(
      'div',
      {
        style: themeVars,
        className: 'min-h-screen bg-theme-background font-theme-body text-theme-foreground',
      },
      React.createElement(SsrPageContent, { content: options.content, mediaUrls }),
    );

  const element = React.createElement(
    'html',
    { lang: 'en' },
    React.createElement(
      'head',
      null,
      React.createElement('meta', { charSet: 'utf-8' }),
      React.createElement('meta', {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      }),
      React.createElement('title', null, options.title),
      React.createElement('link', {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Geist:wght@100..900&display=swap',
      }),
      React.createElement('link', {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&display=swap',
      }),
      React.createElement('link', {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Instrument+Sans:ital,wght@0,400..700;1,400..700&family=Instrument+Serif:ital@0;1&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Lato:ital,wght@0,100;0,300;0,400;0,700;0,900;1,100;1,300;1,400;1,700;1,900&family=Merriweather:ital,opsz,wght@0,18..144,300..900;1,18..144,300..900&family=Nunito+Sans:ital,opsz,wght@0,6..12,200..1000;1,6..12,200..1000&family=Oswald:wght@200..700&family=Outfit:wght@100..900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&family=Source+Sans+3:ital,wght@0,200..900;1,200..900&family=Space+Grotesk:wght@300..700&family=Syne:wght@400..800&display=swap',
      }),
      React.createElement('link', { rel: 'stylesheet', href: '/_assets/global.v1.css' }),
      React.createElement('style', {
        dangerouslySetInnerHTML: { __html: styles },
      }),
      React.createElement('link', {
        rel: 'stylesheet',
        href: '/_assets/render.v1.css'
      })
    ),
    React.createElement('body', null, bodyContent),
  );

  const html = renderToString(element);
  return `<!DOCTYPE html>${html}`;
}