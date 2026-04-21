type StructuredItemType = "feature" | "testimonial" | "stat";

interface ComponentProps {
  [key: string]: unknown;
}

interface BaseNode {
  id: string;
  type: "SECTION" | "COMPONENT" | "SLOT_ITEM";
  parentId: string | null;
  slotName: string | null;
  templateKey?: string | null;
}

interface ComponentNode extends BaseNode {
  type: "COMPONENT";
  componentType: string;
  props: ComponentProps;
}

interface SlotItemNode extends BaseNode {
  type: "SLOT_ITEM";
  itemType: StructuredItemType;
  slots: Record<string, string[]>;
}

interface StructuredSlotState {
  templateItemId: string;
  itemType: StructuredItemType;
}

interface SectionNode extends BaseNode {
  type: "SECTION";
  sectionType: string;
  variantId: string;
  settings: Record<string, unknown>;
  slots: Record<string, string[]>;
  structuredSlots?: Record<string, StructuredSlotState>;
}

type BuilderNode = SectionNode | SlotItemNode | ComponentNode;

export interface AiComponentEntry {
  componentType: string;
  props?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface AiGeneratedBranding {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    foreground: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    baseSize: number;
    typeScale: string;
  };
  borderRadius: string;
  buttonStyle: string;
  spacing: {
    containerPadding: string;
    sectionGap: string;
  };
}

const ALLOWED_HEADING_FONTS = [
  "Instrument Sans",
  "Bricolage Grotesque",
  "Space Grotesk",
  "Syne",
  "Oswald",
  "Playfair Display",
  "Instrument Serif",
] as const;

const ALLOWED_BODY_FONTS = [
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

const ALLOWED_TYPE_SCALES = ["compact", "balanced", "classic", "distinct", "bold"] as const;

const ALLOWED_BUTTON_STYLES = ["gradient", "flat", "skeuomorphic", "outline", "pill"] as const;

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;

function isAllowed<T extends string>(value: string, allowed: readonly T[]): value is T {
  return (allowed as readonly string[]).includes(value);
}

export function sanitizeAiGeneratedBranding(raw: AiGeneratedBranding | undefined): Record<string, unknown> {
  if (!raw) {
    return {};
  }

  const colors = isRecord(raw.colors) ? (raw.colors as Record<string, unknown>) : ({} as Record<string, unknown>);
  const typography = isRecord(raw.typography) ? (raw.typography as Record<string, unknown>) : ({} as Record<string, unknown>);
  const spacing = isRecord(raw.spacing) ? (raw.spacing as Record<string, unknown>) : ({} as Record<string, unknown>);

  const headingFont =
    typeof typography.headingFont === "string" && isAllowed(typography.headingFont, ALLOWED_HEADING_FONTS)
      ? typography.headingFont
      : "Instrument Sans";

  const bodyFont =
    typeof typography.bodyFont === "string" && isAllowed(typography.bodyFont, ALLOWED_BODY_FONTS)
      ? typography.bodyFont
      : "Inter";

  const typeScale =
    typeof typography.typeScale === "string" && isAllowed(typography.typeScale, ALLOWED_TYPE_SCALES)
      ? typography.typeScale
      : "classic";

  const buttonStyle =
    typeof raw.buttonStyle === "string" && isAllowed(raw.buttonStyle, ALLOWED_BUTTON_STYLES)
      ? raw.buttonStyle
      : "gradient";

  const baseSize =
    typeof typography.baseSize === "number" && typography.baseSize >= 12 && typography.baseSize <= 24
      ? typography.baseSize
      : 16;

  const primary = typeof colors.primary === "string" && HEX_REGEX.test(colors.primary) ? colors.primary : "#3b82f6";
  const secondary = typeof colors.secondary === "string" && HEX_REGEX.test(colors.secondary) ? colors.secondary : "#64748b";
  const accent = typeof colors.accent === "string" && HEX_REGEX.test(colors.accent) ? colors.accent : "#f59e0b";
  const background = typeof colors.background === "string" && HEX_REGEX.test(colors.background) ? colors.background : "#ffffff";
  const foreground = typeof colors.foreground === "string" && HEX_REGEX.test(colors.foreground) ? colors.foreground : "#0f172a";

  const borderRadius =
    typeof raw.borderRadius === "string" && raw.borderRadius.length > 0
      ? raw.borderRadius
      : "0.5rem";

  const containerPadding =
    typeof spacing.containerPadding === "string" && spacing.containerPadding.length > 0
      ? spacing.containerPadding
      : "2rem";

  const sectionGap =
    typeof spacing.sectionGap === "string" && spacing.sectionGap.length > 0
      ? spacing.sectionGap
      : "4rem";

  return {
    colors: { primary, secondary, accent, background, foreground },
    typography: { headingFont, bodyFont, baseSize, typeScale },
    borderRadius,
    buttonStyle,
    spacing: { containerPadding, sectionGap },
  };
}

export interface AiGeneratedSection {
  variantId: string;
  settings?: Record<string, string | number | boolean>;
  slots: Record<string, unknown[]>;
}

export interface AiGeneratedWebsite {
  branding: AiGeneratedBranding;
  sections: AiGeneratedSection[];
}

export const AI_GENERATION_SECTION_LIBRARY = [
  {
    variantId: "navbar-simple",
    description: "Header with branding, navigation links, and one optional CTA.",
    slotRules: [
      "logo: array of logo, text, image, or icon components",
      "links: array of link components",
      "actions: array with zero or one button or link component",
    ],
  },
  {
    variantId: "hero-centered",
    description: "Centered hero with stacked text, optional actions, and optional image.",
    slotRules: [
      "body: array of text components",
      "actions: array of button or link components",
      "media: array with zero or one image component that references an existing mediaId",
    ],
  },
  {
    variantId: "hero-split",
    description: "Two-column hero with text on one side and one image on the other.",
    slotRules: [
      "body: array of text components",
      "actions: array of button or link components",
      "media: array with zero or one image component that references an existing mediaId",
    ],
  },
  {
    variantId: "content-text",
    description: "Simple content section for narrative or service details.",
    slotRules: [
      "body: array of text components",
    ],
  },
  {
    variantId: "content-with-image",
    description: "Text content with one supporting image and optional actions.",
    slotRules: [
      "body: array of text components",
      "actions: array of button or link components",
      "media: array with zero or one image component that references an existing mediaId",
    ],
  },
  {
    variantId: "features-grid",
    description: "Feature grid with a short header and repeated structured feature items.",
    slotRules: [
      "header: array of text components",
      "items: array of objects shaped like { iconName?, title, body }",
    ],
  },
  {
    variantId: "testimonials-grid",
    description: "Testimonial cards with a short header and repeated review items.",
    slotRules: [
      "header: array of text components",
      "items: array of objects shaped like { quote, author, role }",
    ],
  },
  {
    variantId: "stats-row",
    description: "Numeric proof strip with repeated stat items.",
    slotRules: [
      "items: array of objects shaped like { value, label }",
    ],
  },
  {
    variantId: "cta-banner",
    description: "Compact CTA near the end of the page.",
    slotRules: [
      "body: array of text components",
      "actions: array of button or link components",
    ],
  },
  {
    variantId: "footer-simple",
    description: "Simple footer with one short text block and useful links.",
    slotRules: [
      "body: array of text components",
      "links: array of link components",
    ],
  },
] as const;

const SECTION_LIBRARY = {
  "navbar-simple": {
    sectionType: "header",
    slots: ["logo", "links", "actions"],
  },
  "hero-centered": {
    sectionType: "hero",
    slots: ["body", "actions", "media"],
  },
  "hero-split": {
    sectionType: "hero",
    slots: ["body", "actions", "media"],
  },
  "content-text": {
    sectionType: "content",
    slots: ["body"],
  },
  "content-with-image": {
    sectionType: "content",
    slots: ["body", "actions", "media"],
  },
  "features-grid": {
    sectionType: "features",
    slots: ["header", "items"],
    structuredSlot: { name: "items", itemType: "feature" as const },
  },
  "testimonials-grid": {
    sectionType: "testimonials",
    slots: ["header", "items"],
    structuredSlot: { name: "items", itemType: "testimonial" as const },
  },
  "stats-row": {
    sectionType: "stats",
    slots: ["items"],
    structuredSlot: { name: "items", itemType: "stat" as const },
  },
  "cta-banner": {
    sectionType: "cta",
    slots: ["body", "actions"],
  },
  "footer-simple": {
    sectionType: "footer",
    slots: ["body", "links"],
  },
} as const;

type SupportedVariantId = keyof typeof SECTION_LIBRARY;

interface StructuredTemplateDefinition {
  itemType: StructuredItemType;
  templates: Array<{
    templateKey: string;
    componentType: string;
    props: ComponentProps;
  }>;
}

const STRUCTURED_SLOT_LIBRARY: Record<string, StructuredTemplateDefinition> = {
  "features-grid:items": {
    itemType: "feature",
    templates: [
      {
        templateKey: "feature-icon",
        componentType: "icon",
        props: { iconName: "lucide:star", size: "lg", color: "primary" },
      },
      {
        templateKey: "feature-title",
        componentType: "text",
        props: { content: "Feature title", as: "heading", size: "L" },
      },
      {
        templateKey: "feature-body",
        componentType: "text",
        props: { content: "Feature description", as: "paragraph" },
      },
    ],
  },
  "testimonials-grid:items": {
    itemType: "testimonial",
    templates: [
      {
        templateKey: "testimonial-quote",
        componentType: "text",
        props: { content: "Customer quote", as: "paragraph" },
      },
      {
        templateKey: "testimonial-author",
        componentType: "text",
        props: { content: "Customer name", as: "heading", size: "L" },
      },
      {
        templateKey: "testimonial-role",
        componentType: "text",
        props: { content: "Owner, Company", as: "paragraph", size: "SM", color: "muted" },
      },
    ],
  },
  "stats-row:items": {
    itemType: "stat",
    templates: [
      {
        templateKey: "stat-value",
        componentType: "text",
        props: { content: "100+", as: "heading", size: "2XL", color: "primary" },
      },
      {
        templateKey: "stat-label",
        componentType: "text",
        props: { content: "Customers served", as: "paragraph", size: "SM", color: "muted" },
      },
    ],
  },
};

interface FlatPageData {
  rootOrder: string[];
  nodes: Record<string, BuilderNode>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

function asSupportedVariantId(value: string): SupportedVariantId | null {
  return value in SECTION_LIBRARY ? (value as SupportedVariantId) : null;
}

function asComponentEntry(value: unknown): AiComponentEntry | null {
  if (!isRecord(value) || typeof value.componentType !== "string") {
    return null;
  }

  return {
    ...value,
    componentType: value.componentType,
    props: isRecord(value.props) ? value.props : {},
  };
}

function createComponentNode(
  parentId: string,
  slotName: string,
  component: AiComponentEntry,
  templateKey: string | null = null,
): ComponentNode {
  const props = isRecord(component.props) ? { ...component.props } : {};

  if (component.componentType === "image") {
    delete props.src;
    delete props.mediaUrl;
  }

  if (component.componentType === "video") {
    delete props.videoSrc;
    delete props.mediaUrl;
    delete props.poster;
    delete props.posterUrl;
  }

  return {
    id: createId(component.componentType),
    type: "COMPONENT",
    parentId,
    slotName,
    templateKey,
    componentType: component.componentType,
    props,
  };
}

function createTemplateNodes(
  sectionId: string,
  template: StructuredTemplateDefinition,
): { structuredState: StructuredSlotState; nodes: Record<string, BuilderNode> } {
  const itemNodeId = createId("template");
  const contentIds: string[] = [];
  const nodes: Record<string, BuilderNode> = {};

  for (const definition of template.templates) {
    const componentId = createId(definition.componentType);
    contentIds.push(componentId);
    nodes[componentId] = {
      id: componentId,
      type: "COMPONENT",
      parentId: itemNodeId,
      slotName: "content",
      templateKey: definition.templateKey,
      componentType: definition.componentType,
      props: { ...definition.props },
    };
  }

  nodes[itemNodeId] = {
    id: itemNodeId,
    type: "SLOT_ITEM",
    parentId: sectionId,
    slotName: null,
    templateKey: null,
    itemType: template.itemType,
    slots: {
      content: contentIds,
    },
  };

  return {
    structuredState: {
      templateItemId: itemNodeId,
      itemType: template.itemType,
    },
    nodes,
  };
}

function stringField(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : null;
}

function featureItemComponents(itemId: string, item: Record<string, unknown>): ComponentNode[] | null {
  const title = stringField(item.title);
  const body = stringField(item.body);
  if (!title || !body) {
    return null;
  }

  return [
    createComponentNode(itemId, "content", {
      componentType: "icon",
      props: {
        iconName: stringField(item.iconName) ?? "lucide:star",
        size: "lg",
        color: "primary",
      },
    }, "feature-icon"),
    createComponentNode(itemId, "content", {
      componentType: "text",
      props: {
        content: title,
        as: "heading",
        size: "L",
      },
    }, "feature-title"),
    createComponentNode(itemId, "content", {
      componentType: "text",
      props: {
        content: body,
        as: "paragraph",
      },
    }, "feature-body"),
  ];
}

function testimonialItemComponents(itemId: string, item: Record<string, unknown>): ComponentNode[] | null {
  const quote = stringField(item.quote);
  const author = stringField(item.author);
  const role = stringField(item.role);
  if (!quote || !author || !role) {
    return null;
  }

  return [
    createComponentNode(itemId, "content", {
      componentType: "text",
      props: { content: quote, as: "paragraph" },
    }, "testimonial-quote"),
    createComponentNode(itemId, "content", {
      componentType: "text",
      props: { content: author, as: "heading", size: "L" },
    }, "testimonial-author"),
    createComponentNode(itemId, "content", {
      componentType: "text",
      props: { content: role, as: "paragraph", size: "SM", color: "muted" },
    }, "testimonial-role"),
  ];
}

function statItemComponents(itemId: string, item: Record<string, unknown>): ComponentNode[] | null {
  const value = stringField(item.value);
  const label = stringField(item.label);
  if (!value || !label) {
    return null;
  }

  return [
    createComponentNode(itemId, "content", {
      componentType: "text",
      props: { content: value, as: "heading", size: "2XL", color: "primary" },
    }, "stat-value"),
    createComponentNode(itemId, "content", {
      componentType: "text",
      props: { content: label, as: "paragraph", size: "SM", color: "muted" },
    }, "stat-label"),
  ];
}

function appendBasicSlot(
  sectionId: string,
  slotName: string,
  entries: unknown[] | undefined,
  section: SectionNode,
  nodes: Record<string, BuilderNode>,
) {
  const slot = section.slots[slotName] ?? (section.slots[slotName] = []);
  for (const entry of entries ?? []) {
    const component = asComponentEntry(entry);
    if (!component) {
      continue;
    }

    const node = createComponentNode(sectionId, slotName, component);
    slot.push(node.id);
    nodes[node.id] = node;
  }
}

function appendStructuredItems(
  section: SectionNode,
  slotName: "items",
  itemType: StructuredItemType,
  entries: unknown[] | undefined,
  nodes: Record<string, BuilderNode>,
) {
  const template = STRUCTURED_SLOT_LIBRARY[`${section.variantId}:${slotName}`];
  if (!template) {
    return;
  }

  const slot = section.slots[slotName] ?? (section.slots[slotName] = []);
  const templateNodes = createTemplateNodes(section.id, template);

  section.structuredSlots = {
    ...(section.structuredSlots ?? {}),
    [slotName]: templateNodes.structuredState,
  };

  for (const [nodeId, node] of Object.entries(templateNodes.nodes)) {
    nodes[nodeId] = node;
  }

  for (const entry of entries ?? []) {
    if (!isRecord(entry) || "componentType" in entry) {
      continue;
    }

    const itemId = createId(itemType);
    const contentNodes =
      itemType === "feature"
        ? featureItemComponents(itemId, entry)
        : itemType === "testimonial"
          ? testimonialItemComponents(itemId, entry)
          : statItemComponents(itemId, entry);

    if (!contentNodes || contentNodes.length === 0) {
      continue;
    }

    nodes[itemId] = {
      id: itemId,
      type: "SLOT_ITEM",
      parentId: section.id,
      slotName,
      templateKey: null,
      itemType: template.itemType,
      slots: {
        content: contentNodes.map((node) => node.id),
      },
    };

    slot.push(itemId);

    for (const node of contentNodes) {
      nodes[node.id] = node;
    }
  }
}

export function flattenAiGeneratedWebsite(website: AiGeneratedWebsite): FlatPageData {
  const rootOrder: string[] = [];
  const nodes: Record<string, BuilderNode> = {};

  for (const sectionData of website.sections ?? []) {
    const slots = isRecord(sectionData.slots) ? sectionData.slots : {};
    const variantId = asSupportedVariantId(sectionData.variantId);
    if (!variantId) {
      continue;
    }

    const definition = SECTION_LIBRARY[variantId];
    const sectionId = createId("section");
    const section: SectionNode = {
      id: sectionId,
      type: "SECTION",
      parentId: null,
      slotName: null,
      templateKey: null,
      sectionType: definition.sectionType,
      variantId,
      settings: sectionData.settings ? { ...sectionData.settings } : {},
      slots: Object.fromEntries(definition.slots.map((slotName) => [slotName, []])),
      structuredSlots: undefined,
    };

    rootOrder.push(sectionId);
    nodes[sectionId] = section;

    appendBasicSlot(sectionId, "logo", Array.isArray(slots.logo) ? slots.logo : undefined, section, nodes);
    appendBasicSlot(sectionId, "links", Array.isArray(slots.links) ? slots.links : undefined, section, nodes);
    appendBasicSlot(sectionId, "actions", Array.isArray(slots.actions) ? slots.actions : undefined, section, nodes);
    appendBasicSlot(sectionId, "body", Array.isArray(slots.body) ? slots.body : undefined, section, nodes);
    appendBasicSlot(sectionId, "media", Array.isArray(slots.media) ? slots.media : undefined, section, nodes);
    appendBasicSlot(sectionId, "header", Array.isArray(slots.header) ? slots.header : undefined, section, nodes);

    if ("structuredSlot" in definition) {
      appendStructuredItems(
        section,
        definition.structuredSlot.name,
        definition.structuredSlot.itemType,
        Array.isArray(slots[definition.structuredSlot.name])
          ? slots[definition.structuredSlot.name]
          : undefined,
        nodes,
      );
    }
  }

  return { rootOrder, nodes };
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
