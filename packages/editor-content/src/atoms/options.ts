export interface AtomOption<TValue extends string = string> {
  value: TValue;
  label: string;
}

export function defineAtomOptions<
  const TOptions extends readonly AtomOption<string>[],
>(options: TOptions) {
  return options;
}

export type AtomOptionValue<
  TOptions extends readonly AtomOption<string>[],
> = TOptions[number]['value'];

export const BADGE_VARIANT_OPTIONS = defineAtomOptions([
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'accent', label: 'Accent' },
  { value: 'outline', label: 'Outline' },
]);
export type BadgeVariant = AtomOptionValue<typeof BADGE_VARIANT_OPTIONS>;

export const BADGE_SIZE_OPTIONS = defineAtomOptions([
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
]);
export type BadgeSize = AtomOptionValue<typeof BADGE_SIZE_OPTIONS>;

export const BUTTON_VARIANT_OPTIONS = defineAtomOptions([
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'outline', label: 'Outline' },
  { value: 'ghost', label: 'Ghost' },
]);
export type ButtonVariant = AtomOptionValue<typeof BUTTON_VARIANT_OPTIONS>;

export const BUTTON_SIZE_OPTIONS = defineAtomOptions([
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
]);
export type ButtonSize = AtomOptionValue<typeof BUTTON_SIZE_OPTIONS>;

export const CARDS_COLUMN_OPTIONS = defineAtomOptions([
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
]);
export type CardsAtomColumnCount = AtomOptionValue<typeof CARDS_COLUMN_OPTIONS>;

export const CARDS_GAP_OPTIONS = defineAtomOptions([
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
]);
export type CardsGap = AtomOptionValue<typeof CARDS_GAP_OPTIONS>;

export const CARDS_ALIGN_OPTIONS = defineAtomOptions([
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
]);
export type CardsAlign = AtomOptionValue<typeof CARDS_ALIGN_OPTIONS>;

export const CARDS_VARIANT_OPTIONS = defineAtomOptions([
  { value: 'outline', label: 'Outline' },
  { value: 'soft', label: 'Soft' },
  { value: 'elevated', label: 'Elevated' },
]);
export type CardsVariant = AtomOptionValue<typeof CARDS_VARIANT_OPTIONS>;

export const TESTIMONIALS_COLUMN_OPTIONS = CARDS_COLUMN_OPTIONS;
export type TestimonialsAtomColumnCount = AtomOptionValue<typeof TESTIMONIALS_COLUMN_OPTIONS>;

export const TESTIMONIALS_GAP_OPTIONS = CARDS_GAP_OPTIONS;
export type TestimonialsGap = AtomOptionValue<typeof TESTIMONIALS_GAP_OPTIONS>;

export const TESTIMONIALS_ALIGN_OPTIONS = CARDS_ALIGN_OPTIONS;
export type TestimonialsAlign = AtomOptionValue<typeof TESTIMONIALS_ALIGN_OPTIONS>;

export const TESTIMONIALS_VARIANT_OPTIONS = defineAtomOptions([
  { value: 'card', label: 'Card' },
  { value: 'soft', label: 'Soft' },
  { value: 'minimal', label: 'Minimal' },
]);
export type TestimonialsVariant = AtomOptionValue<typeof TESTIMONIALS_VARIANT_OPTIONS>;

export const GALLERY_COLUMN_OPTIONS = CARDS_COLUMN_OPTIONS;
export type GalleryAtomColumnCount = AtomOptionValue<typeof GALLERY_COLUMN_OPTIONS>;

export const GALLERY_GAP_OPTIONS = CARDS_GAP_OPTIONS;
export type GalleryGap = AtomOptionValue<typeof GALLERY_GAP_OPTIONS>;

export const GALLERY_VARIANT_OPTIONS = defineAtomOptions([
  { value: 'clean', label: 'Clean' },
  { value: 'framed', label: 'Framed' },
  { value: 'overlay', label: 'Overlay' },
]);
export type GalleryVariant = AtomOptionValue<typeof GALLERY_VARIANT_OPTIONS>;

export const DIVIDER_ORIENTATION_OPTIONS = defineAtomOptions([
  { value: 'horizontal', label: 'Horizontal' },
  { value: 'vertical', label: 'Vertical' },
]);
export type DividerOrientation = AtomOptionValue<
  typeof DIVIDER_ORIENTATION_OPTIONS
>;

export const DIVIDER_VARIANT_OPTIONS = defineAtomOptions([
  { value: 'solid', label: 'Solid' },
  { value: 'dashed', label: 'Dashed' },
  { value: 'dotted', label: 'Dotted' },
]);
export type DividerVariant = AtomOptionValue<typeof DIVIDER_VARIANT_OPTIONS>;

export const DIVIDER_THICKNESS_OPTIONS = defineAtomOptions([
  { value: 'thin', label: 'Thin' },
  { value: 'medium', label: 'Medium' },
  { value: 'thick', label: 'Thick' },
]);
export type DividerThickness = AtomOptionValue<
  typeof DIVIDER_THICKNESS_OPTIONS
>;

export const DIVIDER_COLOR_OPTIONS = defineAtomOptions([
  { value: 'default', label: 'Default' },
  { value: 'muted', label: 'Muted' },
  { value: 'primary', label: 'Primary' },
  { value: 'accent', label: 'Accent' },
]);
export type DividerColor = AtomOptionValue<typeof DIVIDER_COLOR_OPTIONS>;

export const DIVIDER_LENGTH_OPTIONS = defineAtomOptions([
  { value: 'full', label: 'Full' },
  { value: '3/4', label: '3/4' },
  { value: '1/2', label: '1/2' },
  { value: '1/4', label: '1/4' },
]);
export type DividerLength = AtomOptionValue<typeof DIVIDER_LENGTH_OPTIONS>;

export const DIVIDER_SPACING_OPTIONS = defineAtomOptions([
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
]);
export type DividerSpacing = AtomOptionValue<typeof DIVIDER_SPACING_OPTIONS>;

export const ICON_SIZE_OPTIONS = defineAtomOptions([
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
  { value: 'xl', label: 'XL' },
]);
export type IconSize = AtomOptionValue<typeof ICON_SIZE_OPTIONS>;

export const ICON_COLOR_OPTIONS = defineAtomOptions([
  { value: 'default', label: 'Default' },
  { value: 'muted', label: 'Muted' },
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'accent', label: 'Accent' },
]);
export type IconColor = AtomOptionValue<typeof ICON_COLOR_OPTIONS>;

export const IMAGE_ASPECT_RATIO_OPTIONS = defineAtomOptions([
  { value: 'auto', label: 'Auto' },
  { value: 'square', label: 'Square' },
  { value: '16/9', label: '16:9' },
  { value: '4/3', label: '4:3' },
  { value: '3/2', label: '3:2' },
  { value: '21/9', label: '21:9' },
]);
export type ImageAspectRatio = AtomOptionValue<typeof IMAGE_ASPECT_RATIO_OPTIONS>;

export const IMAGE_OBJECT_FIT_OPTIONS = defineAtomOptions([
  { value: 'cover', label: 'Cover' },
  { value: 'contain', label: 'Contain' },
  { value: 'fill', label: 'Fill' },
  { value: 'none', label: 'None' },
]);
export type ImageObjectFit = AtomOptionValue<typeof IMAGE_OBJECT_FIT_OPTIONS>;

export const IMAGE_ROUNDED_OPTIONS = defineAtomOptions([
  { value: 'none', label: 'None' },
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
  { value: 'full', label: 'Full' },
]);
export type ImageRounded = AtomOptionValue<typeof IMAGE_ROUNDED_OPTIONS>;

export const LINK_VARIANT_OPTIONS = defineAtomOptions([
  { value: 'default', label: 'Default' },
  { value: 'muted', label: 'Muted' },
  { value: 'primary', label: 'Primary' },
  { value: 'underline', label: 'Underline' },
]);
export type LinkVariant = AtomOptionValue<typeof LINK_VARIANT_OPTIONS>;

export const LINK_SIZE_OPTIONS = defineAtomOptions([
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
]);
export type LinkSize = AtomOptionValue<typeof LINK_SIZE_OPTIONS>;

export const LOGO_TYPE_OPTIONS = defineAtomOptions([
  { value: 'Text', label: 'Text' },
]);
export type LogoType = AtomOptionValue<typeof LOGO_TYPE_OPTIONS>;

export const LOGO_SIZE_OPTIONS = defineAtomOptions([
  { value: 'SM', label: 'Small' },
  { value: 'Base', label: 'Base' },
  { value: 'LG', label: 'Large' },
]);
export type LogoSize = AtomOptionValue<typeof LOGO_SIZE_OPTIONS>;

export const TEXT_ROLE_OPTIONS = defineAtomOptions([
  { value: 'paragraph', label: 'Text' },
  { value: 'heading', label: 'Heading' },
  { value: 'eyebrow', label: 'Label' },
]);
export type TextRole = AtomOptionValue<typeof TEXT_ROLE_OPTIONS>;

export const TEXT_ALIGN_OPTIONS = defineAtomOptions([
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
]);
export type TextAlign = AtomOptionValue<typeof TEXT_ALIGN_OPTIONS>;

export const TEXT_HEADING_SIZE_OPTIONS = defineAtomOptions([
  { value: 'lg', label: 'L' },
  { value: 'xl', label: 'XL' },
  { value: '2xl', label: '2XL' },
]);
export type HeadingSize = AtomOptionValue<typeof TEXT_HEADING_SIZE_OPTIONS>;

export const TEXT_PARAGRAPH_SIZE_OPTIONS = defineAtomOptions([
  { value: 'SM', label: 'SM' },
  { value: 'Base', label: 'Base' },
  { value: 'LG', label: 'LG' },
]);
export type ParagraphSize = AtomOptionValue<
  typeof TEXT_PARAGRAPH_SIZE_OPTIONS
>;

export const TEXT_EYEBROW_SIZE_OPTIONS = defineAtomOptions([
  { value: 'SM', label: 'SM' },
  { value: 'Base', label: 'Base' },
]);
export type EyebrowSize = AtomOptionValue<typeof TEXT_EYEBROW_SIZE_OPTIONS>;

type TextSizeMap = {
  heading: HeadingSize;
  paragraph: ParagraphSize;
  eyebrow: EyebrowSize;
};

export type TextSizeByRole<TTextRole extends TextRole> = TextSizeMap[TTextRole];
export type TextSize = TextSizeMap[TextRole];

export const TEXT_SIZE_OPTIONS_BY_ROLE = {
  heading: TEXT_HEADING_SIZE_OPTIONS,
  paragraph: TEXT_PARAGRAPH_SIZE_OPTIONS,
  eyebrow: TEXT_EYEBROW_SIZE_OPTIONS,
} as const satisfies {
  [TRole in TextRole]: ReadonlyArray<AtomOption<TextSizeByRole<TRole>>>;
};

export const TEXT_DEFAULT_SIZE_BY_ROLE = {
  heading: 'xl',
  paragraph: 'Base',
  eyebrow: 'SM',
} as const satisfies {
  [TRole in TextRole]: TextSizeByRole<TRole>;
};

export function getDefaultTextSize<TTextRole extends TextRole>(
  role: TTextRole,
): TextSizeByRole<TTextRole> {
  return TEXT_DEFAULT_SIZE_BY_ROLE[role];
}

export function isTextSizeForRole<TTextRole extends TextRole>(
  role: TTextRole,
  size: TextSize | undefined,
): size is TextSizeByRole<TTextRole> {
  return TEXT_SIZE_OPTIONS_BY_ROLE[role].some((option) => option.value === size);
}

export const VIDEO_PROVIDER_OPTIONS = defineAtomOptions([
  { value: 'self-hosted', label: 'Media Library' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'vimeo', label: 'Vimeo' },
]);
export type VideoProvider = AtomOptionValue<typeof VIDEO_PROVIDER_OPTIONS>;

export const VIDEO_ASPECT_RATIO_OPTIONS = defineAtomOptions([
  { value: 'auto', label: 'Auto' },
  { value: '16/9', label: '16:9' },
  { value: '4/3', label: '4:3' },
  { value: '1/1', label: '1:1' },
  { value: '21/9', label: '21:9' },
]);
export type VideoAspectRatio = AtomOptionValue<typeof VIDEO_ASPECT_RATIO_OPTIONS>;

export const VIDEO_ROUNDED_OPTIONS = defineAtomOptions([
  { value: 'none', label: 'None' },
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
  { value: 'full', label: 'Full' },
]);
export type VideoRounded = AtomOptionValue<typeof VIDEO_ROUNDED_OPTIONS>;
