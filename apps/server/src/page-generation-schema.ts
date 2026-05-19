import {
  canAcceptDefinitionAtomInSlot,
  createDefinitionAtom,
  createDefinitionCardsItem,
  createDefinitionGalleryItem,
  createDefinitionSection,
  createDefinitionTestimonialsItem,
  definitionAtomTypes,
  getDefinitionSectionEntry,
  getDefinitionSlotDefinitions,
  sectionDefinitions,
  type DefinitionAtomType,
  type DefinitionBuilderNode,
  type DefinitionSectionEntry,
  type DefinitionSectionVariantId,
} from "@sme-suite/editor-content/definitions";
import {
  BRANDING_BODY_FONTS,
  BRANDING_HEADING_FONTS,
  normalizeBranding,
  type Branding,
} from "@sme-suite/domain/branding";

interface FlatPageData {
  rootOrder: string[];
  nodes: Record<string, DefinitionBuilderNode>;
}

export interface AiGeneratedBranding {
  colors: {
    primary: string;
    background: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
  };
}

export interface AiGeneratedAtom {
  atomType: string;
  props?: Record<string, unknown>;
}

export interface AiGeneratedSection {
  variantId: string;
  props?: Record<string, unknown>;
  slots: Record<string, unknown[]>;
}

export interface AiGeneratedWebsite {
  branding: AiGeneratedBranding;
  header: AiGeneratedSection[] | null;
  sections: AiGeneratedSection[];
  footer: AiGeneratedSection[] | null;
}

export interface AiGenerationSlotManifest {
  name: string;
  label: string;
  accepts: DefinitionAtomType[];
  maxItems?: number;
}

export interface AiGenerationSectionManifest {
  variantId: DefinitionSectionVariantId;
  label: string;
  slots: AiGenerationSlotManifest[];
}

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;

const ATOM_TYPES = [...definitionAtomTypes];
const TEXT_ROLES = ["heading", "paragraph", "eyebrow"] as const;
const TEXT_ALIGNS = ["left", "center", "right"] as const;
const HEADING_SIZES = ["lg", "xl", "2xl"] as const;
const PARAGRAPH_SIZES = ["SM", "Base", "LG"] as const;
const EYEBROW_SIZES = ["SM", "Base"] as const;
const BUTTON_VARIANTS = ["primary", "secondary", "outline", "ghost"] as const;
const LINK_VARIANTS = ["default", "muted", "primary", "underline"] as const;
const CONTROL_SIZES = ["sm", "md", "lg"] as const;
const LOGO_SIZES = ["SM", "Base", "LG"] as const;
const IMAGE_ASPECT_RATIOS = ["auto", "square", "16/9", "4/3", "3/2", "21/9"] as const;
const IMAGE_OBJECT_FITS = ["cover", "contain", "fill", "none"] as const;
const IMAGE_ROUNDED = ["none", "sm", "md", "lg", "full"] as const;
const GRID_COLUMNS = ["1", "2", "3", "4"] as const;
const GRID_GAPS = ["sm", "md", "lg"] as const;
const GRID_ALIGNS = ["left", "center"] as const;
const CARDS_VARIANTS = ["outline", "soft", "elevated"] as const;
const TESTIMONIALS_VARIANTS = ["card", "soft", "minimal"] as const;
const GALLERY_VARIANTS = ["clean", "framed", "overlay"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isAllowed<T extends string>(value: string, allowed: readonly T[]): value is T {
  return (allowed as readonly string[]).includes(value);
}

function stringField(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function booleanField(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

function enumField<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return typeof value === "string" && isAllowed(value, allowed) ? value : undefined;
}

function asAtomType(value: string): DefinitionAtomType | null {
  return definitionAtomTypes.includes(value as DefinitionAtomType)
    ? (value as DefinitionAtomType)
    : null;
}

function asSectionVariantId(value: string): DefinitionSectionVariantId | null {
  return getDefinitionSectionEntry(value) ? (value as DefinitionSectionVariantId) : null;
}

export function getAiGenerationSectionManifest(): AiGenerationSectionManifest[] {
  const sections: AiGenerationSectionManifest[] = [];
  const entries = Object.entries(sectionDefinitions) as Array<[
    DefinitionSectionVariantId,
    DefinitionSectionEntry,
  ]>;

  for (const [variantId, entry] of entries) {
    sections.push({
      variantId,
      label: entry.label,
      slots: entry.slots.map((slot) => ({
        name: slot.name,
        label: slot.label ?? slot.name,
        accepts: [...slot.accepts],
        maxItems: slot.maxItems,
      })),
    });
  }

  return sections;
}

export function buildAiGenerationSectionGuide(): string {
  return getAiGenerationSectionManifest()
    .map((section) => {
      const slotRules = section.slots
        .map((slot) => {
          const max = slot.maxItems === undefined ? "" : `, max ${slot.maxItems}`;
          return `- ${slot.name}: accepts ${slot.accepts.join(", ")}${max}`;
        })
        .join("\n");

      return `${section.variantId}: ${section.label}\n${slotRules}`;
    })
    .join("\n\n");
}

function buildSectionArraySchema(description: string) {
  const variantIds = getAiGenerationSectionManifest().map((section) => section.variantId);
  return {
    type: "array" as const,
    description,
    items: {
      type: "object" as const,
      additionalProperties: false,
      required: ["variantId", "props", "slots"] as const,
      properties: {
        variantId: { type: "string" as const, enum: variantIds },
        props: {
          type: "object" as const,
          description: "Section props. Use {} when no custom section props are needed.",
          additionalProperties: true,
        },
        slots: {
          type: "object" as const,
          description: "Map of slot name to atom entries.",
          additionalProperties: {
            type: "array" as const,
            items: {
              type: "object" as const,
              additionalProperties: false,
              required: ["atomType", "props"] as const,
              properties: {
                atomType: { type: "string" as const, enum: ATOM_TYPES },
                props: {
                  type: "object" as const,
                  additionalProperties: true,
                },
              },
            },
          },
        },
      },
    },
  };
}

export function buildAiGenerationResponseSchema() {
  return {
    type: "object" as const,
    additionalProperties: false,
    required: ["sections", "branding", "header", "footer"] as const,
    properties: {
      branding: {
        type: "object" as const,
        additionalProperties: false,
        required: ["colors", "typography"] as const,
        properties: {
          colors: {
            type: "object" as const,
            additionalProperties: false,
            required: ["primary", "background"] as const,
            properties: {
              primary: { type: "string" as const, description: "Brand primary hex, e.g. '#2563eb'." },
              background: { type: "string" as const, description: "Page background hex." },
            },
          },
          typography: {
            type: "object" as const,
            additionalProperties: false,
            required: ["headingFont", "bodyFont"] as const,
            properties: {
              headingFont: { type: "string" as const, enum: BRANDING_HEADING_FONTS },
              bodyFont: { type: "string" as const, enum: BRANDING_BODY_FONTS },
            },
          },
        },
      },
      header: buildSectionArraySchema("Site header sections. Typically a single navbar-centered section with logo, navigation links, and a CTA button."),
      sections: buildSectionArraySchema("Ordered page sections from top to bottom."),
      footer: buildSectionArraySchema("Site footer sections. Typically a single footer-simple section with brand, description, links, and legal copy."),
    },
  };
}

export function sanitizeAiGeneratedBranding(raw: AiGeneratedBranding | undefined): Branding {
  if (!raw) {
    return normalizeBranding(undefined);
  }

  const colors: Record<string, unknown> = isRecord(raw.colors) ? raw.colors : {};
  const typography: Record<string, unknown> = isRecord(raw.typography) ? raw.typography : {};

  const headingFont =
    typeof typography.headingFont === "string" && isAllowed(typography.headingFont, BRANDING_HEADING_FONTS)
      ? typography.headingFont
      : "Instrument Sans";

  const bodyFont =
    typeof typography.bodyFont === "string" && isAllowed(typography.bodyFont, BRANDING_BODY_FONTS)
      ? typography.bodyFont
      : "Inter";

  const primary = typeof colors.primary === "string" && HEX_REGEX.test(colors.primary) ? colors.primary : "#3b82f6";
  const background = typeof colors.background === "string" && HEX_REGEX.test(colors.background) ? colors.background : "#ffffff";

  return normalizeBranding({
    colors: { primary, background },
    typography: { headingFont, bodyFont },
  });
}

function sanitizeTextProps(raw: Record<string, unknown>) {
  const as = enumField(raw.as, TEXT_ROLES) ?? "paragraph";
  const size =
    as === "heading"
      ? enumField(raw.size, HEADING_SIZES)
      : as === "eyebrow"
        ? enumField(raw.size, EYEBROW_SIZES)
        : enumField(raw.size, PARAGRAPH_SIZES);

  return {
    content: stringField(raw.content) ?? "Text",
    as,
    ...(size ? { size } : {}),
    ...(enumField(raw.align, TEXT_ALIGNS) ? { align: enumField(raw.align, TEXT_ALIGNS) } : {}),
    ...(booleanField(raw.pretty) !== undefined ? { pretty: booleanField(raw.pretty) } : {}),
  };
}

function sanitizeLinkTarget(raw: Record<string, unknown>) {
  const href = stringField(raw.href);
  const pageSlug = stringField(raw.pageSlug);

  if (pageSlug) {
    return { linkType: "page" as const, pageSlug };
  }

  return {
    linkType: "url" as const,
    href: href ?? "#",
    ...(booleanField(raw.openInNewTab) !== undefined ? { openInNewTab: booleanField(raw.openInNewTab) } : {}),
  };
}

function sanitizeButtonProps(raw: Record<string, unknown>) {
  return {
    label: stringField(raw.label) ?? "Get started",
    variant: enumField(raw.variant, BUTTON_VARIANTS) ?? "primary",
    size: enumField(raw.size, CONTROL_SIZES) ?? "md",
    ...sanitizeLinkTarget(raw),
  };
}

function sanitizeLinkProps(raw: Record<string, unknown>) {
  return {
    label: stringField(raw.label) ?? "Learn more",
    variant: enumField(raw.variant, LINK_VARIANTS) ?? "default",
    size: enumField(raw.size, CONTROL_SIZES) ?? "md",
    ...sanitizeLinkTarget(raw),
  };
}

function sanitizeLogoProps(raw: Record<string, unknown>) {
  return {
    type: "Text" as const,
    text: stringField(raw.text) ?? "Business",
    size: enumField(raw.size, LOGO_SIZES) ?? "Base",
    showMark: booleanField(raw.showMark) ?? true,
  };
}

function sanitizeImageProps(raw: Record<string, unknown>) {
  const mediaId = stringField(raw.mediaId);
  if (!mediaId) {
    return null;
  }

  return {
    mediaId,
    alt: stringField(raw.alt) ?? "Business image",
    aspectRatio: enumField(raw.aspectRatio, IMAGE_ASPECT_RATIOS) ?? "4/3",
    objectFit: enumField(raw.objectFit, IMAGE_OBJECT_FITS) ?? "cover",
    rounded: enumField(raw.rounded, IMAGE_ROUNDED) ?? "lg",
    width: stringField(raw.width) ?? "full",
  };
}

function sanitizeCardsProps(raw: Record<string, unknown>) {
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items = rawItems
    .filter(isRecord)
    .map((item, index) => {
      const title = stringField(item.title);
      const body = stringField(item.body);
      if (!title || !body) {
        return null;
      }

      return createDefinitionCardsItem(
        {
          eyebrow: { content: stringField(item.eyebrow) ?? `Service ${index + 1}` },
          title: { content: title },
          body: { content: body },
          cta: {
            label: stringField(item.ctaLabel) ?? "Learn more",
            href: stringField(item.ctaHref) ?? "#",
          },
        },
        `card-${index + 1}`,
      );
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return {
    columns: enumField(raw.columns, GRID_COLUMNS) ?? "3",
    gap: enumField(raw.gap, GRID_GAPS) ?? "md",
    align: enumField(raw.align, GRID_ALIGNS) ?? "left",
    variant: enumField(raw.variant, CARDS_VARIANTS) ?? "elevated",
    items,
  };
}

function sanitizeTestimonialsProps(raw: Record<string, unknown>) {
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items = rawItems
    .filter(isRecord)
    .map((item, index) => {
      const quote = stringField(item.quote);
      const author = stringField(item.author);
      if (!quote || !author) {
        return null;
      }

      return createDefinitionTestimonialsItem(
        {
          quote: { content: quote },
          author: { content: author },
          role: { content: stringField(item.role) ?? "Customer" },
        },
        `testimonial-${index + 1}`,
      );
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return {
    columns: enumField(raw.columns, GRID_COLUMNS) ?? "3",
    gap: enumField(raw.gap, GRID_GAPS) ?? "md",
    align: enumField(raw.align, GRID_ALIGNS) ?? "left",
    variant: enumField(raw.variant, TESTIMONIALS_VARIANTS) ?? "card",
    items,
  };
}

function sanitizeGalleryProps(raw: Record<string, unknown>) {
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items = rawItems
    .filter(isRecord)
    .map((item, index) => {
      const mediaId = stringField(item.mediaId);
      const mediaUrl = stringField(item.mediaUrl);
      const caption = stringField(item.caption);
      const alt = stringField(item.alt) ?? caption ?? `Gallery image ${index + 1}`;

      if (!mediaId && !mediaUrl && !caption) {
        return null;
      }

      return createDefinitionGalleryItem(
        {
          mediaId: mediaId ?? undefined,
          mediaUrl: mediaUrl ?? undefined,
          alt,
          caption: { content: caption ?? `Gallery image ${index + 1}` },
        },
        `gallery-${index + 1}`,
      );
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return {
    columns: enumField(raw.columns, GRID_COLUMNS) ?? "3",
    gap: enumField(raw.gap, GRID_GAPS) ?? "md",
    variant: enumField(raw.variant, GALLERY_VARIANTS) ?? "clean",
    items,
  };
}

function sanitizeAtomProps(atomType: DefinitionAtomType, rawProps: unknown): Record<string, unknown> | null {
  const props = isRecord(rawProps) ? rawProps : {};

  switch (atomType) {
    case "text":
      return sanitizeTextProps(props);
    case "button":
      return sanitizeButtonProps(props);
    case "link":
      return sanitizeLinkProps(props);
    case "logo":
      return sanitizeLogoProps(props);
    case "image":
      return sanitizeImageProps(props);
    case "cards":
      return sanitizeCardsProps(props);
    case "testimonials":
      return sanitizeTestimonialsProps(props);
    case "gallery":
      return sanitizeGalleryProps(props);
    case "badge":
      return {
        label: stringField(props.label) ?? "New",
      };
    case "icon":
      return {
        name: stringField(props.name) ?? stringField(props.iconName) ?? "lucide:star",
      };
    case "divider":
      return {};
    case "video":
      return null;
    default:
      return null;
  }
}

function sanitizeSectionProps(variantId: DefinitionSectionVariantId, rawProps: unknown): Record<string, unknown> {
  const entry = getDefinitionSectionEntry(variantId);
  const raw = isRecord(rawProps) ? rawProps : {};

  return {
    ...(entry?.defaultProps ?? {}),
    ...raw,
  };
}

export function flattenAiGeneratedSections(rawSections: AiGeneratedSection[]): FlatPageData {
  const rootOrder: string[] = [];
  const nodes: Record<string, DefinitionBuilderNode> = {};

  for (const sectionData of rawSections) {
    if (!isRecord(sectionData)) {
      continue;
    }

    const variantId = asSectionVariantId(sectionData.variantId);
    if (!variantId) {
      continue;
    }

    const section = createDefinitionSection(variantId, sanitizeSectionProps(variantId, sectionData.props));

    nodes[section.id] = section;
    rootOrder.push(section.id);

    const slotEntries = isRecord(sectionData.slots) ? sectionData.slots : {};
    for (const slotDefinition of getDefinitionSlotDefinitions(variantId)) {
      const rawSlotValue = slotEntries[slotDefinition.name];
      const rawEntries: unknown[] = Array.isArray(rawSlotValue) ? rawSlotValue : [];
      const acceptedEntries = rawEntries.slice(0, slotDefinition.maxItems ?? rawEntries.length);

      for (const rawEntry of acceptedEntries) {
        if (!isRecord(rawEntry) || typeof rawEntry.atomType !== "string") {
          continue;
        }

        const atomType = asAtomType(rawEntry.atomType);
        if (!atomType || !canAcceptDefinitionAtomInSlot(variantId, slotDefinition.name, atomType)) {
          continue;
        }

        const props = sanitizeAtomProps(atomType, rawEntry.props);
        if (!props) {
          continue;
        }

        const atom = createDefinitionAtom(atomType, {
          parentId: section.id,
          slotName: slotDefinition.name,
          props,
        });

        section.slots[slotDefinition.name]!.push(atom.id);
        nodes[atom.id] = atom;
      }
    }
  }

  return { rootOrder, nodes };
}

export function flattenAiGeneratedWebsite(website: AiGeneratedWebsite): {
  page: FlatPageData;
  header: FlatPageData | null;
  footer: FlatPageData | null;
} {
  const headerSections = Array.isArray(website.header) ? website.header : [];
  const footerSections = Array.isArray(website.footer) ? website.footer : [];

  return {
    page: flattenAiGeneratedSections(website.sections ?? []),
    header: headerSections.length > 0 ? flattenAiGeneratedSections(headerSections) : null,
    footer: footerSections.length > 0 ? flattenAiGeneratedSections(footerSections) : null,
  };
}

function stripCodeFence(raw: string): string {
  return raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

export function parseAiGeneratedWebsite(raw: string): AiGeneratedWebsite {
  const direct = stripCodeFence(raw);
  const candidates = [direct];

  const firstBrace = direct.indexOf("{");
  const lastBrace = direct.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    candidates.push(direct.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate) as AiGeneratedWebsite;
    } catch {
      continue;
    }
  }

  throw new Error("AI response was not valid JSON");
}
