export type LinkTargetType = 'url' | 'page';

export interface LinkTargetProps {
  linkType?: LinkTargetType;
  href?: string;
  pageId?: string;
  pageSlug?: string;
  openInNewTab?: boolean;
}

export interface ResolvedLinkTarget {
  href: string | undefined;
  isExternal: boolean;
  target: '_blank' | undefined;
  rel: string | undefined;
}

const EXTERNAL_URL_PROTOCOLS = new Set(['http:', 'https:']);
const ALLOWED_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

function trimValue(value: string | undefined): string {
  return value?.trim() ?? '';
}

export function resolvePageHref(pageSlug: string | undefined): string | undefined {
  if (pageSlug === undefined) {
    return undefined;
  }

  const slug = trimValue(pageSlug).replace(/^\/+/, '');

  if (!slug) {
    return '/';
  }

  return `/${slug}`;
}

export function normalizeUrlHref(href: string | undefined): string | undefined {
  const value = trimValue(href);

  if (!value) {
    return undefined;
  }

  if (value.startsWith('#') || value.startsWith('/') || value.startsWith('./') || value.startsWith('../')) {
    return value;
  }

  if (value.startsWith('//')) {
    return `https:${value}`;
  }

  try {
    const url = new URL(value);
    return ALLOWED_URL_PROTOCOLS.has(url.protocol) ? value : undefined;
  } catch {
    if (/^[^\s@]+\.[^\s@]+(?:\/.*)?$/.test(value)) {
      return `https://${value}`;
    }

    return value;
  }
}

export function isExternalHref(href: string | undefined): boolean {
  if (!href) {
    return false;
  }

  try {
    return EXTERNAL_URL_PROTOCOLS.has(new URL(href).protocol);
  } catch {
    return false;
  }
}

export function resolveLinkTarget({
  linkType = 'url',
  href,
  pageSlug,
  openInNewTab = false,
}: LinkTargetProps): ResolvedLinkTarget {
  const resolvedHref = linkType === 'page'
    ? resolvePageHref(pageSlug)
    : normalizeUrlHref(href);
  const isExternal = isExternalHref(resolvedHref);
  const target = openInNewTab ? '_blank' : undefined;

  return {
    href: resolvedHref,
    isExternal,
    target,
    rel: target ? 'noopener noreferrer' : undefined,
  };
}
