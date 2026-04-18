import {
  LOCALIZABLE_PROP_KEYS,
  isLocalizablePropKey,
  parseLocalizedString,
  resolveLocale,
} from '@sme-suite/editor-content';
import { isComponentNode, type Branding, type BuilderNode, type ComponentProps } from './types';

export interface LocalizedSeoMeta {
  title?: string;
  description?: string;
}

export interface PageLocaleMeta {
  slug?: string;
  seo?: LocalizedSeoMeta;
}

export interface PageContent {
  page: {
    rootOrder: string[];
    nodes: Record<string, BuilderNode>;
  };
  branding?: Branding;
  locales?: Record<string, PageLocaleMeta>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function flattenLocalizableProp(key: string, value: unknown): unknown {
  if (!isLocalizablePropKey(key)) {
    return value;
  }

  if (typeof value === 'string' || typeof value === 'undefined') {
    return value;
  }

  const parsed = parseLocalizedString(value);
  return typeof parsed === 'string' ? parsed : resolveLocale(parsed, 'en', 'en');
}

function transformNodes(nodes: Record<string, BuilderNode>): Record<string, BuilderNode> {
  return Object.fromEntries(
    Object.entries(nodes).map(([nodeId, node]) => {
      if (!isComponentNode(node)) {
        return [nodeId, node];
      }

      const nextProps: ComponentProps = { ...node.props };

      for (const key of LOCALIZABLE_PROP_KEYS) {
        if (!(key in nextProps)) continue;
        nextProps[key] = flattenLocalizableProp(key, nextProps[key]) as ComponentProps[typeof key];
      }

      return [
        nodeId,
        {
          ...node,
          props: nextProps,
        },
      ];
    })
  );
}

export function parsePageContent(raw: unknown): PageContent | null {
  if (!isRecord(raw)) {
    return null;
  }

  const nestedPage = isRecord(raw.page) ? raw.page : raw;
  const rootOrder = Array.isArray(nestedPage.rootOrder)
    ? nestedPage.rootOrder.filter((value): value is string => typeof value === 'string')
    : [];
  const rawNodes = isRecord(nestedPage.nodes) ? (nestedPage.nodes as Record<string, BuilderNode>) : {};

  return {
    page: {
      rootOrder,
      nodes: transformNodes(rawNodes),
    },
    branding: isRecord(raw.branding) ? (raw.branding as unknown as Branding) : undefined,
    locales: isRecord(raw.locales) ? (raw.locales as Record<string, PageLocaleMeta>) : undefined,
  };
}

export function serializePageContent(content: PageContent): PageContent {
  return {
    ...content,
    page: {
      ...content.page,
      nodes: transformNodes(content.page.nodes),
    },
  };
}

export function resolvePageNodesForLocale(
  nodes: Record<string, BuilderNode>,
  _locale: string,
  _fallbackLocale: string
): Record<string, BuilderNode> {
  return transformNodes(nodes);
}

export function getProjectContentLocales(settings: unknown): { defaultLocale: string; locales: string[] } {
  if (!isRecord(settings) || !isRecord(settings.i18n)) {
    return { defaultLocale: 'en', locales: ['en'] };
  }

  const i18n = settings.i18n;

  const defaultLocale =
    typeof i18n.defaultLocale === 'string' && i18n.defaultLocale.length > 0
      ? i18n.defaultLocale
      : 'en';
  const locales = Array.isArray(i18n.locales)
    ? i18n.locales.filter((value): value is string => typeof value === 'string' && value.length > 0)
    : [defaultLocale];

  return {
    defaultLocale,
    locales: locales.length > 0 ? locales : [defaultLocale],
  };
}
