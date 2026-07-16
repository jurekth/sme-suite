export const SECTION_SPACING_PRESETS = {
    small: 'clamp(24px, 4vw, 48px)',
    medium: 'clamp(40px, 6vw, 80px)',
    large: 'clamp(64px, 8vw, 120px)',
    xl: 'clamp(88px, 10vw, 160px)',
};
export const SECTION_SPACING_PRESET_OPTIONS = [
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium' },
    { value: 'large', label: 'Large' },
    { value: 'xl', label: 'XL' },
];
export function resolveSectionSpacingPreset(preset) {
    return preset ? SECTION_SPACING_PRESETS[preset] : undefined;
}
export function getSectionAxisSpacingStyle(spacingTop, spacingBottom) {
    const resolvedTop = resolveSectionSpacingPreset(spacingTop);
    const resolvedBottom = resolveSectionSpacingPreset(spacingBottom);
    if (!resolvedTop && !resolvedBottom) {
        return undefined;
    }
    return {
        ...(resolvedTop ? { paddingTop: resolvedTop } : {}),
        ...(resolvedBottom ? { paddingBottom: resolvedBottom } : {}),
    };
}
