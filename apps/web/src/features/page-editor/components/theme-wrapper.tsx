import { useEffect, useRef } from "react";
import type { Branding } from "../lib/types";

/**
 * Applies branding to an HTML element as CSS custom properties.
 * This is a pure DOM mutation - no React state involved.
 */
function applyBrandingToElement(element: HTMLElement, branding: Branding): void {
  const { colors, typography } = branding;
  const s = element.style;

  // Write raw variables
  s.setProperty('--color-theme-primary-raw', colors.primary);
  s.setProperty('--color-theme-background-raw', colors.background);

  // Write Tailwind v4 theme variables (what utility classes actually read)
  s.setProperty('--color-theme-primary', colors.primary);
  s.setProperty('--color-theme-primary-foreground', colors.primaryForeground);
  s.setProperty('--color-theme-background', colors.background);
  s.setProperty('--color-theme-foreground', colors.foreground);

  s.setProperty('--font-theme-display', `"${typography.headingFont}", system-ui, sans-serif`);
  s.setProperty('--font-theme-body', `"${typography.bodyFont}", system-ui, sans-serif`);
}

export const ThemeWrapper = ({ theme, children }: { theme: Branding, children: React.ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    applyBrandingToElement(ref.current, theme);
  }, [theme]);

  return (
    <div ref={ref}>
      {children}
    </div>
  );
};
