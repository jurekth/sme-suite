/**
 * Localized value helpers for page-builder content.
 *
 * Persisted data may store either plain strings or bare locale maps.
 * At runtime we wrap locale maps in a discriminated object so editor code
 * can branch cleanly without guessing.
 */

export const LOCALIZABLE_PROP_KEYS = [
  'content',
  'label',
  'title',
  'excerpt',
  'alt',
  'placeholder',
  'helpText',
] as const;

export type LocalizablePropKey = (typeof LOCALIZABLE_PROP_KEYS)[number];
export type LocaleCode = string;

export interface LocalizedString {
  __localized: true;
  values: Record<LocaleCode, string>;
}

export type LocalizedPropValue = string | LocalizedString;

function isStringRecord(value: unknown): value is Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const entries = Object.entries(value);
  return entries.length > 0 && entries.every(([key, entryValue]) => key.length > 0 && typeof entryValue === 'string');
}

export function isLocalizablePropKey(key: string): key is LocalizablePropKey {
  return (LOCALIZABLE_PROP_KEYS as readonly string[]).includes(key);
}

export function isLocalizedString(value: unknown): value is LocalizedString {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const candidate = value as { __localized?: unknown; values?: unknown };
  return candidate.__localized === true && isStringRecord(candidate.values);
}

export function parseLocalizedString(value: unknown): string | LocalizedString {
  if (typeof value === 'string') {
    return value;
  }

  if (isLocalizedString(value)) {
    return value;
  }

  if (isStringRecord(value)) {
    return {
      __localized: true,
      values: value,
    };
  }

  return '';
}

export function serializeLocalizedString(
  value: string | LocalizedString | undefined
): string | Record<string, string> | undefined {
  if (typeof value === 'string' || typeof value === 'undefined') {
    return value;
  }

  if (isLocalizedString(value)) {
    return value.values;
  }

  return undefined;
}

export function resolveLocale(
  value: string | LocalizedString | undefined,
  locale: string,
  fallbackLocale: string
): string {
  if (typeof value === 'string') {
    return value;
  }

  if (!value) {
    return '';
  }

  return value.values[locale] ?? value.values[fallbackLocale] ?? '';
}

export function setLocalizedValue(
  current: string | LocalizedString | undefined,
  locale: string,
  nextValue: string,
  fallbackLocale?: string
): LocalizedString {
  if (isLocalizedString(current)) {
    return {
      __localized: true,
      values: {
        ...current.values,
        [locale]: nextValue,
      },
    };
  }

  const values: Record<string, string> = {};
  const seedLocale = fallbackLocale ?? locale;

  if (typeof current === 'string' && current.length > 0) {
    values[seedLocale] = current;
  }

  values[locale] = nextValue;

  return {
    __localized: true,
    values,
  };
}
