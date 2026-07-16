export function defineAtomOptions(options) {
    return options;
}
export const BADGE_VARIANT_OPTIONS = defineAtomOptions([
    { value: 'primary', label: 'Primary' },
    { value: 'secondary', label: 'Secondary' },
    { value: 'accent', label: 'Accent' },
    { value: 'outline', label: 'Outline' },
]);
export const BADGE_SIZE_OPTIONS = defineAtomOptions([
    { value: 'sm', label: 'Small' },
    { value: 'md', label: 'Medium' },
    { value: 'lg', label: 'Large' },
]);
export const BUTTON_VARIANT_OPTIONS = defineAtomOptions([
    { value: 'primary', label: 'Primary' },
    { value: 'secondary', label: 'Secondary' },
    { value: 'outline', label: 'Outline' },
    { value: 'ghost', label: 'Ghost' },
]);
export const BUTTON_SIZE_OPTIONS = defineAtomOptions([
    { value: 'sm', label: 'Small' },
    { value: 'md', label: 'Medium' },
    { value: 'lg', label: 'Large' },
]);
export const CARDS_COLUMN_OPTIONS = defineAtomOptions([
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3', label: '3' },
    { value: '4', label: '4' },
]);
export const CARDS_GAP_OPTIONS = defineAtomOptions([
    { value: 'sm', label: 'Small' },
    { value: 'md', label: 'Medium' },
    { value: 'lg', label: 'Large' },
]);
export const CARDS_ALIGN_OPTIONS = defineAtomOptions([
    { value: 'left', label: 'Left' },
    { value: 'center', label: 'Center' },
]);
export const CARDS_VARIANT_OPTIONS = defineAtomOptions([
    { value: 'outline', label: 'Outline' },
    { value: 'soft', label: 'Soft' },
    { value: 'elevated', label: 'Elevated' },
]);
export const TESTIMONIALS_COLUMN_OPTIONS = CARDS_COLUMN_OPTIONS;
export const TESTIMONIALS_GAP_OPTIONS = CARDS_GAP_OPTIONS;
export const TESTIMONIALS_ALIGN_OPTIONS = CARDS_ALIGN_OPTIONS;
export const TESTIMONIALS_VARIANT_OPTIONS = defineAtomOptions([
    { value: 'card', label: 'Card' },
    { value: 'soft', label: 'Soft' },
    { value: 'minimal', label: 'Minimal' },
]);
export const DIVIDER_ORIENTATION_OPTIONS = defineAtomOptions([
    { value: 'horizontal', label: 'Horizontal' },
    { value: 'vertical', label: 'Vertical' },
]);
export const DIVIDER_VARIANT_OPTIONS = defineAtomOptions([
    { value: 'solid', label: 'Solid' },
    { value: 'dashed', label: 'Dashed' },
    { value: 'dotted', label: 'Dotted' },
]);
export const DIVIDER_THICKNESS_OPTIONS = defineAtomOptions([
    { value: 'thin', label: 'Thin' },
    { value: 'medium', label: 'Medium' },
    { value: 'thick', label: 'Thick' },
]);
export const DIVIDER_COLOR_OPTIONS = defineAtomOptions([
    { value: 'default', label: 'Default' },
    { value: 'muted', label: 'Muted' },
    { value: 'primary', label: 'Primary' },
    { value: 'accent', label: 'Accent' },
]);
export const DIVIDER_LENGTH_OPTIONS = defineAtomOptions([
    { value: 'full', label: 'Full' },
    { value: '3/4', label: '3/4' },
    { value: '1/2', label: '1/2' },
    { value: '1/4', label: '1/4' },
]);
export const DIVIDER_SPACING_OPTIONS = defineAtomOptions([
    { value: 'sm', label: 'Small' },
    { value: 'md', label: 'Medium' },
    { value: 'lg', label: 'Large' },
]);
export const ICON_SIZE_OPTIONS = defineAtomOptions([
    { value: 'sm', label: 'Small' },
    { value: 'md', label: 'Medium' },
    { value: 'lg', label: 'Large' },
    { value: 'xl', label: 'XL' },
]);
export const ICON_COLOR_OPTIONS = defineAtomOptions([
    { value: 'default', label: 'Default' },
    { value: 'muted', label: 'Muted' },
    { value: 'primary', label: 'Primary' },
    { value: 'secondary', label: 'Secondary' },
    { value: 'accent', label: 'Accent' },
]);
export const IMAGE_ASPECT_RATIO_OPTIONS = defineAtomOptions([
    { value: 'auto', label: 'Auto' },
    { value: 'square', label: 'Square' },
    { value: '16/9', label: '16:9' },
    { value: '4/3', label: '4:3' },
    { value: '3/2', label: '3:2' },
    { value: '21/9', label: '21:9' },
]);
export const IMAGE_OBJECT_FIT_OPTIONS = defineAtomOptions([
    { value: 'cover', label: 'Cover' },
    { value: 'contain', label: 'Contain' },
    { value: 'fill', label: 'Fill' },
    { value: 'none', label: 'None' },
]);
export const IMAGE_ROUNDED_OPTIONS = defineAtomOptions([
    { value: 'none', label: 'None' },
    { value: 'sm', label: 'Small' },
    { value: 'md', label: 'Medium' },
    { value: 'lg', label: 'Large' },
    { value: 'full', label: 'Full' },
]);
export const LINK_VARIANT_OPTIONS = defineAtomOptions([
    { value: 'default', label: 'Default' },
    { value: 'muted', label: 'Muted' },
    { value: 'primary', label: 'Primary' },
    { value: 'underline', label: 'Underline' },
]);
export const LINK_SIZE_OPTIONS = defineAtomOptions([
    { value: 'sm', label: 'Small' },
    { value: 'md', label: 'Medium' },
    { value: 'lg', label: 'Large' },
]);
export const LOGO_TYPE_OPTIONS = defineAtomOptions([
    { value: 'Text', label: 'Text' },
]);
export const LOGO_SIZE_OPTIONS = defineAtomOptions([
    { value: 'SM', label: 'Small' },
    { value: 'Base', label: 'Base' },
    { value: 'LG', label: 'Large' },
]);
export const TEXT_ROLE_OPTIONS = defineAtomOptions([
    { value: 'paragraph', label: 'Text' },
    { value: 'heading', label: 'Heading' },
    { value: 'eyebrow', label: 'Label' },
]);
export const TEXT_ALIGN_OPTIONS = defineAtomOptions([
    { value: 'left', label: 'Left' },
    { value: 'center', label: 'Center' },
    { value: 'right', label: 'Right' },
]);
export const TEXT_HEADING_SIZE_OPTIONS = defineAtomOptions([
    { value: 'lg', label: 'L' },
    { value: 'xl', label: 'XL' },
    { value: '2xl', label: '2XL' },
]);
export const TEXT_PARAGRAPH_SIZE_OPTIONS = defineAtomOptions([
    { value: 'SM', label: 'SM' },
    { value: 'Base', label: 'Base' },
    { value: 'LG', label: 'LG' },
]);
export const TEXT_EYEBROW_SIZE_OPTIONS = defineAtomOptions([
    { value: 'SM', label: 'SM' },
    { value: 'Base', label: 'Base' },
]);
export const TEXT_SIZE_OPTIONS_BY_ROLE = {
    heading: TEXT_HEADING_SIZE_OPTIONS,
    paragraph: TEXT_PARAGRAPH_SIZE_OPTIONS,
    eyebrow: TEXT_EYEBROW_SIZE_OPTIONS,
};
export const TEXT_DEFAULT_SIZE_BY_ROLE = {
    heading: 'xl',
    paragraph: 'Base',
    eyebrow: 'SM',
};
export function getDefaultTextSize(role) {
    return TEXT_DEFAULT_SIZE_BY_ROLE[role];
}
export function isTextSizeForRole(role, size) {
    return TEXT_SIZE_OPTIONS_BY_ROLE[role].some((option) => option.value === size);
}
export const VIDEO_PROVIDER_OPTIONS = defineAtomOptions([
    { value: 'self-hosted', label: 'Media Library' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'vimeo', label: 'Vimeo' },
]);
export const VIDEO_ASPECT_RATIO_OPTIONS = defineAtomOptions([
    { value: 'auto', label: 'Auto' },
    { value: '16/9', label: '16:9' },
    { value: '4/3', label: '4:3' },
    { value: '1/1', label: '1:1' },
    { value: '21/9', label: '21:9' },
]);
export const VIDEO_ROUNDED_OPTIONS = defineAtomOptions([
    { value: 'none', label: 'None' },
    { value: 'sm', label: 'Small' },
    { value: 'md', label: 'Medium' },
    { value: 'lg', label: 'Large' },
    { value: 'full', label: 'Full' },
]);
