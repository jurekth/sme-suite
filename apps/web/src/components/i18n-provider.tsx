import { I18nProvider } from "@lingui/react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  activateCatalog,
  defaultLocale,
  getStoredLocale,
  i18n,
  loadCatalog,
  setStoredLocale,
  type Locale,
} from "@/lib/i18n";

interface AppI18nProviderProps {
  children: ReactNode;
  initialLocale?: Locale;
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function AppI18nProvider({ children, initialLocale }: AppI18nProviderProps) {
  const [locale, setLocale] = useState<Locale>(() => getStoredLocale() ?? initialLocale ?? defaultLocale);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoaded(false);

    loadCatalog(locale).then((messages) => {
      if (cancelled) return;
      activateCatalog(locale, messages);
      setLoaded(true);
    });

    return () => {
      cancelled = true;
    };
  }, [locale]);

  function changeLocale(next: Locale) {
    setStoredLocale(next);
    setLocale(next);
  }

  if (!loaded) return null;

  return (
    <I18nProvider i18n={i18n}>
      <I18nContext.Provider value={{ locale, setLocale: changeLocale }}>
        {children}
      </I18nContext.Provider>
    </I18nProvider>
  );
}

export function useI18nLocale(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18nLocale must be used within AppI18nProvider");
  }
  return ctx;
}

export function useChangeLocale() {
  const { setLocale } = useI18nLocale();
  return setLocale;
}
