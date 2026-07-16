const PUBLIC_ICONIFY_API_BASE_URL = 'https://api.iconify.design';
export const DEFAULT_ICON_NAME = 'lucide:star';
function pascalToKebabCase(value) {
    return value
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/_/g, '-')
        .toLowerCase();
}
function splitPublicIconName(value) {
    const normalized = value.trim().replace(/\//g, ':');
    if (!normalized || normalized.startsWith('@')) {
        return null;
    }
    if (normalized.includes(':')) {
        const [prefix, ...rest] = normalized.split(':');
        const name = rest.join(':').trim();
        if (!prefix || !name) {
            return null;
        }
        return {
            prefix: prefix.toLowerCase(),
            name: name.replace(/_/g, '-').toLowerCase(),
        };
    }
    const inferredName = normalized.includes('-') || normalized === normalized.toLowerCase()
        ? normalized
        : pascalToKebabCase(normalized);
    return {
        prefix: 'lucide',
        name: inferredName.replace(/_/g, '-').toLowerCase(),
    };
}
export function normalizeIconName(value) {
    const parsed = splitPublicIconName(value ?? '');
    if (!parsed) {
        return DEFAULT_ICON_NAME;
    }
    return `${parsed.prefix}:${parsed.name}`;
}
export function getIconifySvgUrl(value) {
    const normalized = normalizeIconName(value);
    const [prefix, name] = normalized.split(':');
    return `${PUBLIC_ICONIFY_API_BASE_URL}/${prefix}/${name}.svg`;
}
