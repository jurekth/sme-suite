import { useEffect, useRef } from "react";
import type { Branding, TypeScaleRatio, ButtonStyle } from "../lib/types";

const TYPE_SCALE_RATIOS: Record<TypeScaleRatio, number> = {
    'compact': 1.125,
    'balanced': 1.200,
    'classic': 1.250,
    'distinct': 1.333,
    'bold': 1.414,
};

export const THEME_VARS = {
    primary: '--color-theme-primary-raw',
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
    fontHeading: '--font-theme-heading',
    fontBody: '--font-theme-body',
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
    text7xl: '--text-theme-7xl',
} as const;

/**
 * Computes a modular type scale from a base size and ratio.
 * Returns sizes in rem for responsive scaling.
 */
function computeTypeScale(baseSize: number, ratio: TypeScaleRatio): Record<string, string> {
    const r = TYPE_SCALE_RATIOS[ratio];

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
    s.setProperty('--color-theme-primary-raw', colors.primary);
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
    s.setProperty('--button-style-theme', buttonStyle);

    element.setAttribute('data-button-style', buttonStyle);
    s.setProperty('--font-theme-heading', `"${typography.headingFont}", system-ui, sans-serif`);
    s.setProperty('--font-theme-body', `"${typography.bodyFont}", system-ui, sans-serif`);
    s.setProperty('--spacing-theme-container', spacing.containerPadding);
    s.setProperty('--spacing-theme-section', spacing.sectionGap);
    s.setProperty('font-family', `"${typography.bodyFont}"`);

    // Set type scale CSS variables
    s.setProperty('--text-theme-xs', typeScale['xs']);
    s.setProperty('--text-theme-sm', typeScale['sm']);
    s.setProperty('--text-theme-base', typeScale['base']);
    s.setProperty('--text-theme-lg', typeScale['lg']);
    s.setProperty('--text-theme-xl', typeScale['xl']);
    s.setProperty('--text-theme-2xl', typeScale['2xl']);
    s.setProperty('--text-theme-3xl', typeScale['3xl']);
    s.setProperty('--text-theme-4xl', typeScale['4xl']);
    s.setProperty('--text-theme-5xl', typeScale['5xl']);
    s.setProperty('--text-theme-6xl', typeScale['6xl']);
    s.setProperty('--text-theme-7xl', typeScale['7xl']);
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
    )
}