import { i18n, type Messages } from "@lingui/core";

export const locales = ["en", "de"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeLabels: Record<Locale, string> = {
  en: "English",
  de: "Deutsch",
};

const STORAGE_KEY = "klero.locale";

export function isLocale(value: string | null): value is Locale {
  return value !== null && (locales as readonly string[]).includes(value);
}

export function getStoredLocale(): Locale | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return isLocale(value) ? value : null;
  } catch {
    return null;
  }
}

export function setStoredLocale(locale: Locale): void {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // ignore storage failures (private mode, quota, etc.)
  }
}

export async function loadCatalog(locale: Locale): Promise<Messages> {
  const { messages } = await import(`@/locales/${locale}.po`);
  return messages;
}

export function activateCatalog(locale: Locale, messages: Messages): void {
  i18n.load(locale, messages);
  i18n.activate(locale);
}

export { i18n };
