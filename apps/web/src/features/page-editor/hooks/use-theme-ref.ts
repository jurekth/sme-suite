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
import type { Branding } from '@f/page-editor/lib/types';
import { BRANDING_THEME_VARS, generateBrandingThemeVariables } from '@sme-suite/domain/branding';

/**
 * Applies branding to an HTML element as CSS custom properties.
 * This is a pure DOM mutation - no React state involved.
 */
function applyBrandingToElement(element: HTMLElement, branding: Branding): void {
  const s = element.style;
  for (const [name, value] of Object.entries(generateBrandingThemeVariables(branding))) {
    s.setProperty(name, value);
  }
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
  fontDisplay: BRANDING_THEME_VARS.fontDisplay,
  fontBody: BRANDING_THEME_VARS.fontBody,
  primary: BRANDING_THEME_VARS.primary,
  background: BRANDING_THEME_VARS.background,
  textBase: '--text-theme-text-base',
} as const;

export default useThemeRef;
