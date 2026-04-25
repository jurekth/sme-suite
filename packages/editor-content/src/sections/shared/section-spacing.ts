import type { CSSProperties } from 'react';

export const SECTION_SPACING_PRESETS = {
  small: 'clamp(24px, 4vw, 48px)',
  medium: 'clamp(40px, 6vw, 80px)',
  large: 'clamp(64px, 8vw, 120px)',
  xl: 'clamp(88px, 10vw, 160px)',
} as const;

export type SectionSpacingPreset = keyof typeof SECTION_SPACING_PRESETS;

export const SECTION_SPACING_PRESET_OPTIONS: ReadonlyArray<{
  value: SectionSpacingPreset;
  label: string;
}> = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
  { value: 'xl', label: 'XL' },
] as const;

export function resolveSectionSpacing(
  sectionSpacing?: SectionSpacingPreset,
): string | undefined {
  return sectionSpacing ? SECTION_SPACING_PRESETS[sectionSpacing] : undefined;
}

export function getSectionSpacingStyle(
  sectionSpacing?: SectionSpacingPreset,
): CSSProperties | undefined {
  const resolvedSpacing = resolveSectionSpacing(sectionSpacing);

  if (!resolvedSpacing) {
    return undefined;
  }

  return {
    paddingTop: resolvedSpacing,
    paddingBottom: resolvedSpacing,
  };
}
