import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

interface ContentLocaleContextValue {
  currentLocale: string;
  defaultLocale: string;
  locales: string[];
  setCurrentLocale: (locale: string) => void;
}

const ContentLocaleContext = createContext<ContentLocaleContextValue | null>(null);

interface ContentLocaleProviderProps {
  defaultLocale: string;
  locales: string[];
  children: React.ReactNode;
}

export function ContentLocaleProvider({
  defaultLocale,
  locales,
  children,
}: ContentLocaleProviderProps) {
  const normalizedLocales = locales.length > 0 ? locales : [defaultLocale];
  const [currentLocale, setCurrentLocale] = useState<string>(
    normalizedLocales.includes(defaultLocale) ? defaultLocale : (normalizedLocales[0] ?? defaultLocale)
  );

  useEffect(() => {
    if (!normalizedLocales.includes(currentLocale)) {
      setCurrentLocale(normalizedLocales.includes(defaultLocale) ? defaultLocale : (normalizedLocales[0] ?? defaultLocale));
    }
  }, [currentLocale, defaultLocale, normalizedLocales]);

  const value = useMemo(
    () => ({
      currentLocale,
      defaultLocale,
      locales: normalizedLocales,
      setCurrentLocale,
    }),
    [currentLocale, defaultLocale, normalizedLocales]
  );

  return (
    <ContentLocaleContext.Provider value={value}>
      {children}
    </ContentLocaleContext.Provider>
  );
}

export function useContentLocale() {
  const context = useContext(ContentLocaleContext);

  if (!context) {
    throw new Error('useContentLocale must be used within ContentLocaleProvider');
  }

  return context;
}
