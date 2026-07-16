import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  type BuilderNode,
  type RepeatableFields,
  type RepeatableImageField,
  type RepeatableImageValue,
  type RepeatableRenderField,
  isAtomNode,
  isSectionNode,
  ImageAtom,
  PageNodeTree,
  definePageRenderAdapter,
  getSectionImageObjectPosition,
  normalizeCardsAtomProps,
  normalizeTestimonialsAtomProps,
  type AtomRenderComponent,
  type SectionFieldAdapter,
  type SectionRenderComponent,
} from '@sme-suite/editor-content';
import {
  DEFAULT_BRANDING,
  generateBrandingThemeStylesheet,
  generateBrandingThemeVariables,
  normalizeBranding,
  type Branding,
} from '@sme-suite/domain/branding';
import { getPresetUrl } from '@sme-suite/media';

export interface PageContent {
  rootOrder: string[];
  nodes: Record<string, BuilderNode>;
}

export type MediaUrlMap = Record<string, string>;

interface SsrRenderContext {
  mediaUrls: MediaUrlMap;
}

export function collectMediaIds(content: PageContent): string[] {
  const mediaIds = new Set<string>();

  for (const node of Object.values(content.nodes)) {
    if (isSectionNode(node)) {
      collectMediaIdsFromValue((node.props as Record<string, unknown>).content, mediaIds);
      continue;
    }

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
  }

  return Array.from(mediaIds);
}

function collectMediaIdsFromValue(value: unknown, mediaIds: Set<string>) {
  if (!value || typeof value !== 'object') return;

  if (Array.isArray(value)) {
    for (const item of value) {
      collectMediaIdsFromValue(item, mediaIds);
    }
    return;
  }

  const record = value as Record<string, unknown>;
  const mediaId = record.mediaId;
  if (typeof mediaId === 'string' && mediaId.length > 0) {
    mediaIds.add(mediaId);
  }

  for (const nestedValue of Object.values(record)) {
    collectMediaIdsFromValue(nestedValue, mediaIds);
  }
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

const SsrImageAtomRenderer: AtomRenderComponent<'image', SsrRenderContext> = ({
  node,
  context,
  renderDefault,
}) => {
  const mediaId = node.props.mediaId;
  const mediaUrl = mediaId ? context.mediaUrls[mediaId] : undefined;

  return <>{renderDefault(mediaUrl ? { mediaUrl } : undefined)}</>;
};

const SsrVideoAtomRenderer: AtomRenderComponent<'video', SsrRenderContext> = ({
  node,
  context,
  renderDefault,
}) => {
  const mediaId = node.props.mediaId;
  const posterMediaId = node.props.posterMediaId;

  return (
    <>
      {renderDefault({
        ...(mediaId && context.mediaUrls[mediaId]
          ? { mediaUrl: context.mediaUrls[mediaId] }
          : {}),
        ...(posterMediaId && context.mediaUrls[posterMediaId]
          ? { posterUrl: context.mediaUrls[posterMediaId] }
          : {}),
      })}
    </>
  );
};

const SsrTestimonialsGridSectionRenderer: SectionRenderComponent<'testimonials-grid', SsrRenderContext> = ({
  node,
  context,
  renderDefault,
}) => {
  const rawContent = (node.props as unknown as Record<string, unknown>).content;
  const content = normalizeTestimonialsAtomProps(
    (rawContent ?? { items: [] }) as Parameters<typeof normalizeTestimonialsAtomProps>[0],
  );
  const renderField = createSsrRepeatableFieldRenderer(context.mediaUrls) as RepeatableRenderField<typeof content.fields>;

  return (
    <>
      {renderDefault({
        content: { ...content, fields: content.fields, items: content.items },
        renderField,
      })}
    </>
  );
};

const SsrFeaturesCardsSectionRenderer: SectionRenderComponent<'features-cards', SsrRenderContext> = ({
  node,
  context,
  renderDefault,
}) => {
  const rawContent = (node.props as unknown as Record<string, unknown>).content;
  const content = normalizeCardsAtomProps(
    (rawContent ?? { items: [] }) as Parameters<typeof normalizeCardsAtomProps>[0],
  );
  const renderField = createSsrRepeatableFieldRenderer(context.mediaUrls) as RepeatableRenderField<typeof content.fields>;

  return (
    <>
      {renderDefault({
        content: { ...content, fields: content.fields, items: content.items },
        renderField,
      })}
    </>
  );
};

const ssrFieldAdapter = {
  image: ({ context, value, imageProps }) => {
    const mediaId = value?.mediaId;
    const mediaUrl = mediaId && context.mediaUrls[mediaId]
      ? context.mediaUrls[mediaId]
      : value?.mediaUrl;

    return React.createElement(ImageAtom, {
      ...imageProps,
      mediaId,
      mediaUrl,
      alt: value?.alt ?? '',
      caption: value?.caption,
      objectFit: value?.fit ?? imageProps.objectFit,
      objectPosition: getSectionImageObjectPosition(value?.focalPoint),
    });
  },
  imageArray: ({ context, items, imageProps }) => {
    return React.createElement(
      React.Fragment,
      null,
      ...items.map((item) => {
        const mediaId = item.mediaId;
        const mediaUrl = mediaId && context.mediaUrls[mediaId]
          ? context.mediaUrls[mediaId]
          : item.mediaUrl;

        return React.createElement(ImageAtom, {
          key: item.id,
          ...imageProps,
          mediaId,
          mediaUrl,
          alt: item.alt ?? '',
          caption: item.caption,
          objectFit: item.fit ?? imageProps.objectFit,
          objectPosition: getSectionImageObjectPosition(item.focalPoint),
        });
      }),
    );
  },
} satisfies SectionFieldAdapter<SsrRenderContext>;

const ssrPageAdapter = definePageRenderAdapter<SsrRenderContext>({
  atomRenderers: {
    image: SsrImageAtomRenderer,
    video: SsrVideoAtomRenderer,
  },
  sectionRenderers: {
    'testimonials-grid': SsrTestimonialsGridSectionRenderer,
    'features-cards': SsrFeaturesCardsSectionRenderer,
  },
  fieldAdapter: ssrFieldAdapter,
});

const SsrPageNodeTree = PageNodeTree<SsrRenderContext>;

function createSsrRepeatableFieldRenderer<TFields extends RepeatableFields>(
  mediaUrls: MediaUrlMap,
): RepeatableRenderField<TFields> {
  return ({ field, value }) => {
    if (field.atomType !== 'image') return undefined;

    const imageField = field as RepeatableImageField;
    const imageValue = value as RepeatableImageValue | undefined;
    const mediaId = imageValue?.mediaId;
    const resolvedMediaUrl = mediaId && mediaUrls[mediaId]
      ? mediaUrls[mediaId]
      : imageValue?.mediaUrl;

    return React.createElement(ImageAtom, {
      ...imageField.sharedProps,
      mediaId,
      mediaUrl: resolvedMediaUrl,
      alt: imageValue?.alt ?? '',
      caption: imageValue?.caption,
    });
  };
}

function SsrPageContent({
  content,
  mediaUrls,
}: {
  content: PageContent;
  mediaUrls: MediaUrlMap;
}): React.ReactElement {
  return React.createElement(
    'main',
    null,
    React.createElement(SsrPageNodeTree, {
      document: content,
      context: { mediaUrls },
      adapter: ssrPageAdapter,
    }),
  );
}

function SsrNodeTree({
  document,
  mediaUrls,
}: {
  document: PageContent;
  mediaUrls: MediaUrlMap;
}): React.ReactElement {
  return React.createElement(SsrPageNodeTree, {
    document,
    context: { mediaUrls },
    adapter: ssrPageAdapter,
  });
}

export function renderPageToHtml(options: {
  title: string;
  content: PageContent;
  header?: PageContent | null;
  footer?: PageContent | null;
  branding?: Branding;
  mediaUrls?: MediaUrlMap;
  formsApiBaseUrl?: string;
  projectId?: string;
  analyticsApiBaseUrl?: string;
}): string {
  const branding = normalizeBranding(options.branding || DEFAULT_BRANDING);
  const mediaUrls = options.mediaUrls || {};
  const styles = generateBrandingThemeStylesheet(branding);
  const themeVars = generateBrandingThemeVariables(branding);
  const hasHeaderOrFooter = options.header || options.footer;
  const formsConfig = {
    apiBaseUrl: options.formsApiBaseUrl || 'http://localhost:3000',
  };
  const analyticsConfig = options.projectId
    ? {
        projectId: options.projectId,
        apiBaseUrl: options.analyticsApiBaseUrl || options.formsApiBaseUrl || 'http://localhost:3000',
      }
    : null;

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
        href: '/assets/fonts/google-fonts.css',
      }),
      React.createElement('style', {
        dangerouslySetInnerHTML: { __html: styles },
      }),
      React.createElement('link', {
        rel: 'stylesheet',
        href: '/assets/render.v1.css'
      }),
      React.createElement('script', {
        dangerouslySetInnerHTML: {
          __html: `window.__SME_FORMS__=${JSON.stringify(formsConfig)};`,
        },
      }),
      React.createElement('script', {
        src: '/assets/forms.v1.js',
        defer: true,
      }),
      analyticsConfig &&
      React.createElement('script', {
        src: '/assets/cap-widget.v1.js',
        defer: true,
      }),
      analyticsConfig &&
      React.createElement('script', {
        dangerouslySetInnerHTML: {
          __html: `window.__SME_ANALYTICS__=${JSON.stringify(analyticsConfig)};`,
        },
      }),
      analyticsConfig &&
      React.createElement('script', {
        src: '/assets/analytics.v1.js',
        defer: true,
      }),
    ),
    React.createElement('body', null, bodyContent),
  );

  const html = renderToString(element);
  return `<!DOCTYPE html>${html}`;
}
