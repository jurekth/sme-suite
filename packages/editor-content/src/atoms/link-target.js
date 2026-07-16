const EXTERNAL_URL_PROTOCOLS = new Set(['http:', 'https:']);
const ALLOWED_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);
function trimValue(value) {
    return value?.trim() ?? '';
}
export function resolvePageHref(pageSlug) {
    if (pageSlug === undefined) {
        return undefined;
    }
    const slug = trimValue(pageSlug).replace(/^\/+/, '');
    if (!slug) {
        return '/';
    }
    return `/${slug}`;
}
export function normalizeUrlHref(href) {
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
    }
    catch {
        if (/^[^\s@]+\.[^\s@]+(?:\/.*)?$/.test(value)) {
            return `https://${value}`;
        }
        return value;
    }
}
export function isExternalHref(href) {
    if (!href) {
        return false;
    }
    try {
        return EXTERNAL_URL_PROTOCOLS.has(new URL(href).protocol);
    }
    catch {
        return false;
    }
}
export function resolveLinkTarget({ linkType = 'url', href, pageSlug, openInNewTab = false, }) {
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
