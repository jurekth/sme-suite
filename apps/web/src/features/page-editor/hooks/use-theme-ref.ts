/**
 * useThemeRef - Sets CSS variables on an element based on Branding state
 * 
 * This hook provides a stable callback ref that, when attached to an element,
 * keeps the element's CSS custom properties in sync with the Branding store.
 * 
 * PERFORMANCE OPTIMIZATION:
 * - The callback ref is stable (never changes) to prevent React from
 *   re-attaching it and causing child re-renders
 * - We use useRef to store both the element and a reference to the latest branding
 * - Updates happen via useEffect which directly mutates the element's style
 * - This ensures children are never recreated when branding changes
 * 
 * Architecture:
 * - No atoms or sections need to know about branding
 * - They just use Tailwind classes like `bg-theme-primary`, `text-theme-foreground`
 * - This hook updates the CSS variables on the container element
 * - CSS cascade ensures all children inherit the themed values
 * 
 * Usage:
 * ```tsx
 * const themeRef = useThemeRef();
 * return <div ref={themeRef}>{children}</div>;
 * ```
 */

import { useCallback, useRef, useEffect } from 'react';
import { useBuilderStore } from '@f/page-editor/lib/store';
import type { Branding, TypeScaleRatio, ButtonStyle } from '@f/page-editor/lib/types';

/**
 * Type scale ratio values
 * Constrained to usable range (1.125 - 1.414)
 */
const TYPE_SCALE_RATIOS: Record<TypeScaleRatio, number> = {
  'compact': 1.125,
  'balanced': 1.200,
  'classic': 1.250,
  'distinct': 1.333,
  'bold': 1.414,
};

/**
 * Computes a modular type scale from a base size and ratio.
 * Returns sizes in rem for responsive scaling.
 */
function computeTypeScale(baseSize: number, ratio: TypeScaleRatio): Record<string, string> {


  const r = 1.22

  // Base size in rem (assuming 16px root)
  const base = baseSize / 16;

  return {
    // Smaller sizes (fixed ratios for readability)
    'xs': `${(base * 0.75).toFixed(3)}rem`,
    'sm': `${(base * 0.875).toFixed(3)}rem`,
    'base': `${base.toFixed(3)}rem`,
    'lg': `${(base * 1.125).toFixed(3)}rem`,
    // Larger sizes (computed from ratio)
    'xl': `${(base * r).toFixed(3)}rem`,
    '2xl': `${(base * Math.pow(r, 2)).toFixed(3)}rem`,
    '3xl': `${(base * Math.pow(r, 3)).toFixed(3)}rem`,
    '4xl': `${(base * Math.pow(r, 4)).toFixed(3)}rem`,
    '5xl': `${(base * Math.pow(r, 5)).toFixed(3)}rem`,
    '6xl': `${(base * Math.pow(r, 6)).toFixed(3)}rem`,
    '7xl': `${(base * Math.pow(r, 7)).toFixed(3)}rem`,
  };
}

/**
 * Determines if a color is "light" (for contrast calculation)
 */
function isLightColor(hex: string): boolean {
  // Handle invalid hex gracefully
  if (!hex || hex.length < 4) return true;

  try {
    const cleanHex = hex.startsWith('#') ? hex.slice(1) : hex;
    const rgb = parseInt(cleanHex, 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = rgb & 0xff;
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5;
  } catch {
    return true;
  }
}

/**
 * Derives foreground colors based on background luminance
 */
function deriveForegroundColor(bgHex: string): string {
  return isLightColor(bgHex) ? '#0f172a' : '#ffffff';
}

/**
 * Derives muted colors from background
 */
function deriveMutedColors(bgHex: string): { muted: string; mutedForeground: string } {
  if (isLightColor(bgHex)) {
    return { muted: '#f4f4f5', mutedForeground: '#333333' };
  }
  return { muted: '#27272a', mutedForeground: '#a1a1aa' };
}

/**
 * Derives border color from background
 */
function deriveBorderColor(bgHex: string): string {
  return isLightColor(bgHex) ? '#e4e4e7' : '#3f3f46';
}

/**
 * Applies branding to an HTML element as CSS custom properties.
 * This is a pure DOM mutation - no React state involved.
 */
function applyBrandingToElement(element: HTMLElement, branding: Branding): void {
  const { colors, typography, borderRadius, buttonStyle, spacing } = branding;

  // Derive additional colors
  const primaryFg = deriveForegroundColor(colors.primary);
  const secondaryFg = deriveForegroundColor(colors.secondary);
  const accentFg = deriveForegroundColor(colors.accent);
  const { muted, mutedForeground } = deriveMutedColors(colors.background);
  const border = deriveBorderColor(colors.background);

  // Compute type scale from base size and ratio
  const typeScale = computeTypeScale(typography.baseSize, typography.typeScale);

  // Set all CSS custom properties on the element
  // Using style.setProperty for direct DOM mutation (no React re-render)
  const s = element.style;
  /*s.setProperty('--color-theme-primary-raw', colors.primary);
  s.setProperty('--color-theme-primary-foreground-raw', primaryFg);
  s.setProperty('--color-theme-secondary-raw', colors.secondary);
  s.setProperty('--color-theme-secondary-foreground-raw', secondaryFg);
  s.setProperty('--color-theme-accent-raw', colors.accent);
  s.setProperty('--color-theme-accent-foreground-raw', accentFg);
  s.setProperty('--color-theme-background-raw', colors.background);
  s.setProperty('--color-theme-foreground-raw', colors.foreground);
  s.setProperty('--color-theme-muted-raw', muted);
  s.setProperty('--color-theme-muted-foreground-raw', mutedForeground);
  s.setProperty('--color-theme-border-raw', border);
  s.setProperty('--radius-theme', borderRadius);
  s.setProperty('--button-style-theme', buttonStyle);*/

  /* element.setAttribute('data-button-style', buttonStyle);*/
  s.setProperty('--font-theme-display', `"${typography.headingFont}", system-ui, sans-serif`);
  s.setProperty('--font-theme-body', `"${typography.bodyFont}", system-ui, sans-serif`);
  /*s.setProperty('--spacing-theme-container', spacing.containerPadding);
  s.setProperty('--spacing-theme-section', spacing.sectionGap);
  s.setProperty('font-family', `"${typography.bodyFont}"`);*/

  // Set type scale CSS variables
  /*s.setProperty('--text-theme-xs', typeScale['xs']);
  s.setProperty('--text-theme-sm', typeScale['sm']);
  s.setProperty('--text-theme-base', typeScale['base']);
  s.setProperty('--text-theme-lg', typeScale['lg']);
  s.setProperty('--text-theme-xl', typeScale['xl']);
  s.setProperty('--text-theme-2xl', typeScale['2xl']);
  s.setProperty('--text-theme-3xl', typeScale['3xl']);
  s.setProperty('--text-theme-4xl', typeScale['4xl']);
  s.setProperty('--text-theme-5xl', typeScale['5xl']);
  s.setProperty('--text-theme-6xl', typeScale['6xl']);
  s.setProperty('--text-theme-7xl', typeScale['7xl']);*/
}

/**
 * Hook that returns a STABLE callback ref which applies branding CSS variables
 * to the attached element.
 * 
 * CRITICAL: The returned ref never changes identity, preventing React from
 * re-attaching it and causing unnecessary child re-renders.
 * 
 * Updates are handled via:
 * 1. A Zustand subscription that bypasses React's render cycle
 * 2. Direct DOM mutations via element.style.setProperty
 */
export function useThemeRef(): React.RefCallback<HTMLElement> {
  // Store the element reference
  const elementRef = useRef<HTMLElement | null>(null);

  // STABLE callback ref - empty dependency array means it never changes
  const callbackRef = useCallback((element: HTMLElement | null) => {
    elementRef.current = element;

    // Apply initial branding when element is attached
    if (element) {
      const branding = useBuilderStore.getState().branding;
      applyBrandingToElement(element, branding);
    }
  }, []);

  // Subscribe to branding changes and update DOM directly
  // This bypasses React's render cycle entirely
  useEffect(() => {
    // Subscribe to store changes
    const unsubscribe = useBuilderStore.subscribe((state) => {
      // When branding changes, update the DOM directly
      if (elementRef.current) {
        applyBrandingToElement(elementRef.current, state.branding);
      }
    });

    return unsubscribe;
  }, []);

  return callbackRef;
}

/**
 * CSS variable names for reference.
 * Use these when you need to reference the variables directly.
 */
export const THEME_VARS = {
  fontHeading: '--font-theme-heading',
  fontBody: '--font-theme-body',
  /*primary: '--color-theme-primary-raw',
  primaryForeground: '--color-theme-primary-foreground-raw',
  secondary: '--color-theme-secondary-raw',
  secondaryForeground: '--color-theme-secondary-foreground-raw',
  accent: '--color-theme-accent-raw',
  accentForeground: '--color-theme-accent-foreground-raw',
  background: '--color-theme-background-raw',
  foreground: '--color-theme-foreground-raw',
  muted: '--color-theme-muted-raw',
  mutedForeground: '--color-theme-muted-foreground-raw',
  border: '--color-theme-border-raw',
  radius: '--radius-theme',
  buttonStyle: '--button-style-theme',
  
  containerPadding: '--spacing-theme-container',
  sectionGap: '--spacing-theme-section',
  // Type scale
  textXs: '--text-theme-xs',
  textSm: '--text-theme-sm',
  textBase: '--text-theme-base',
  textLg: '--text-theme-lg',
  textXl: '--text-theme-xl',
  text2xl: '--text-theme-2xl',
  text3xl: '--text-theme-3xl',
  text4xl: '--text-theme-4xl',
  text5xl: '--text-theme-5xl',
  text6xl: '--text-theme-6xl',
  text7xl: '--text-theme-7xl',*/
} as const;

/**
 * Export type scale ratios for use in UI components
 */
export { TYPE_SCALE_RATIOS };

export default useThemeRef;
