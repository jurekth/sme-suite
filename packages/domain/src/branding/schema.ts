import { z } from "zod";

export const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export const HexColorSchema = z
  .string()
  .regex(HEX_COLOR_PATTERN, "Expected a 6-digit hex color");

export const BRANDING_HEADING_FONTS = [
  "Instrument Sans",
  "Bricolage Grotesque",
  "Space Grotesk",
  "Syne",
  "Oswald",
  "Playfair Display",
  "Instrument Serif",
] as const;

export const BRANDING_BODY_FONTS = [
  "Inter",
  "DM Sans",
  "Plus Jakarta Sans",
  "Nunito Sans",
  "Source Sans 3",
  "Lato",
  "Poppins",
  "Outfit",
  "Merriweather",
] as const;

export const BrandingSchema = z.object({
  colors: z.object({
    primary: HexColorSchema,
    background: HexColorSchema,
  }),
  typography: z.object({
    headingFont: z.enum(BRANDING_HEADING_FONTS),
    bodyFont: z.enum(BRANDING_BODY_FONTS),
  }),
});

export type Branding = z.infer<typeof BrandingSchema>;
export type BrandingHeadingFont = (typeof BRANDING_HEADING_FONTS)[number];
export type BrandingBodyFont = (typeof BRANDING_BODY_FONTS)[number];
