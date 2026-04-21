import { chat } from "@tanstack/ai";
import { createOpenRouterText } from "@tanstack/ai-openrouter";
import { env } from "@sme-suite/env/server";
import {
  AI_GENERATION_SECTION_LIBRARY,
  flattenAiGeneratedWebsite,
  parseAiGeneratedWebsite,
  sanitizeAiGeneratedBranding,
  type AiGeneratedWebsite,
} from "./page-generation-schema";

export const PAGE_GENERATION_PROMPT_VERSION = 3 as const;

interface PageGenerationContext {
  projectName: string;
  pageName: string;
  pageSlug: string;
  projectDescription?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactAddress?: string;
  prompt: string;
}

const PAGE_GENERATION_RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["sections", "branding"],
  properties: {
    branding: {
      type: "object",
      description:
        "Visual identity for the site. Choose colors, fonts, scale, border radius, button style, and spacing to match the business personality described in the brief.",
      additionalProperties: false,
      required: ["colors", "typography", "borderRadius", "buttonStyle", "spacing"],
      properties: {
        colors: {
          type: "object",
          additionalProperties: false,
          required: ["primary", "secondary", "accent", "background", "foreground"],
          properties: {
            primary: {
              type: "string",
              description: "Brand primary hex, e.g. '#2563eb'. Used for CTAs and highlights.",
            },
            secondary: {
              type: "string",
              description: "Secondary/supporting hex, e.g. '#64748b'. Used for muted elements.",
            },
            accent: {
              type: "string",
              description: "Accent hex, e.g. '#f59e0b'. Used for badges and callouts.",
            },
            background: {
              type: "string",
              description: "Page background hex, e.g. '#ffffff' or '#0f172a' for dark themes.",
            },
            foreground: {
              type: "string",
              description: "Main text hex, e.g. '#0f172a' or '#f8fafc' for dark themes.",
            },
          },
        },
        typography: {
          type: "object",
          additionalProperties: false,
          required: ["headingFont", "bodyFont", "baseSize", "typeScale"],
          properties: {
            headingFont: {
              type: "string",
              enum: ["Instrument Sans", "Bricolage Grotesque", "Space Grotesk", "Syne", "Oswald", "Playfair Display", "Instrument Serif"],
              description: "Google Font name for headings.",
            },
            bodyFont: {
              type: "string",
              enum: ["Inter", "DM Sans", "Plus Jakarta Sans", "Nunito Sans", "Source Sans 3", "Lato", "Poppins", "Outfit", "Merriweather"],
              description: "Google Font name for body text.",
            },
            baseSize: {
              type: "number",
              description: "Base font size in pixels, typically 16.",
            },
            typeScale: {
              type: "string",
              enum: ["compact", "balanced", "classic", "distinct", "bold"],
              description: "Type scale ratio. compact=1.125, balanced=1.2, classic=1.25, distinct=1.333, bold=1.414.",
            },
          },
        },
        borderRadius: {
          type: "string",
          description: "Global border radius, e.g. '0.375rem', '0.5rem', '0.75rem', '9999px'.",
        },
        buttonStyle: {
          type: "string",
          enum: ["gradient", "flat", "skeuomorphic", "outline", "pill"],
          description: "Button visual style. gradient=OKLCH gradient, flat=solid fill, skeuomorphic=3D effect, outline=border only, pill=full-width rounded.",
        },
        spacing: {
          type: "object",
          additionalProperties: false,
          required: ["containerPadding", "sectionGap"],
          properties: {
            containerPadding: {
              type: "string",
              description: "Horizontal container padding, e.g. '2rem'.",
            },
            sectionGap: {
              type: "string",
              description: "Vertical gap between sections, e.g. '4rem'.",
            },
          },
        },
      },
    },
    sections: {
      type: "array",
      description: "Ordered page sections from top to bottom.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["variantId", "settings", "slots"],
        properties: {
          variantId: {
            type: "string",
            description: "One supported section variant id.",
          },
          settings: {
            description:
              "Section-level settings object. Use null when the section does not need settings.",
            anyOf: [
              {
                type: "object",
                additionalProperties: true,
              },
              {
                type: "null",
              },
            ],
          },
          slots: {
            type: "object",
            description:
              "Map of slot name to array entries. Each entry is either a component object or a structured item object.",
            additionalProperties: {
              type: "array",
              items: {
                anyOf: [
                  {
                    type: "object",
                    additionalProperties: false,
                    required: ["componentType", "props"],
                    properties: {
                      componentType: {
                        type: "string",
                        description:
                          "Supported component type such as text, link, image, button, icon, or logo.",
                      },
                      props: {
                        type: "object",
                        description:
                          "Component props object. Keep it realistic and concise.",
                        additionalProperties: true,
                      },
                    },
                  },
                  {
                    type: "object",
                    additionalProperties: false,
                    required: ["iconName", "title", "body"],
                    properties: {
                      iconName: {
                        type: "string",
                        description: "Icon identifier for a feature item.",
                      },
                      title: {
                        type: "string",
                        description: "Feature title.",
                      },
                      body: {
                        type: "string",
                        description: "Feature description.",
                      },
                    },
                  },
                  {
                    type: "object",
                    additionalProperties: false,
                    required: ["quote", "author", "role"],
                    properties: {
                      quote: {
                        type: "string",
                        description: "Testimonial quote.",
                      },
                      author: {
                        type: "string",
                        description: "Person who gave the testimonial.",
                      },
                      role: {
                        type: "string",
                        description: "Short attribution such as Homeowner or Founder.",
                      },
                    },
                  },
                  {
                    type: "object",
                    additionalProperties: false,
                    required: ["label", "value"],
                    properties: {
                      label: {
                        type: "string",
                        description: "Short stat label.",
                      },
                      value: {
                        type: "string",
                        description: "Stat value to highlight.",
                      },
                    },
                  },
                ],
              },
            },
          },
        },
      },
    },
  },
} as const;

function buildSectionGuide(): string {
  return AI_GENERATION_SECTION_LIBRARY.map((section) => {
    const slotRules = section.slotRules.map((rule) => `- ${rule}`).join("\n");
    return [
      `${section.variantId}: ${section.description}`,
      slotRules,
    ].join("\n");
  }).join("\n\n");
}

function buildMasterPrompt(): string {
  return [
    "You generate website-builder pages for SME Suite.",
    "Return raw JSON only.",
    "Do not wrap the response in markdown code fences.",
    "Do not add commentary before or after the JSON.",
    "Use this shape exactly: { \"branding\": { \"colors\": { \"primary\": hex, \"secondary\": hex, \"accent\": hex, \"background\": hex, \"foreground\": hex }, \"typography\": { \"headingFont\": string, \"bodyFont\": string, \"baseSize\": number, \"typeScale\": string }, \"borderRadius\": string, \"buttonStyle\": string, \"spacing\": { \"containerPadding\": string, \"sectionGap\": string } }, \"sections\": [ { \"variantId\": string, \"settings\"?: object, \"slots\": { [slotName]: array } } ] }.",
    "Do not generate ids, uuids, node references, or flat node maps.",
    "Never invent unsupported section variants or unsupported component types.",
    "",
    "BRANDING RULES:",
    "Generate a \"branding\" object that visually matches the business personality described in the brief.",
    "- Colors: Choose a cohesive 5-color palette (primary, secondary, accent, background, foreground). Use accessible contrast between foreground and background. For professional/medical/financial businesses prefer blues and greens; for creative/warm businesses prefer oranges and warm tones; for luxury businesses prefer dark backgrounds with gold/silver accents.",
    "- Typography: headingFont must be one of: 'Instrument Sans', 'Bricolage Grotesque', 'Space Grotesk', 'Syne', 'Oswald', 'Playfair Display', 'Instrument Serif'. bodyFont must be one of: 'Inter', 'DM Sans', 'Plus Jakarta Sans', 'Nunito Sans', 'Source Sans 3', 'Lato', 'Poppins', 'Outfit', 'Merriweather'. Never use any other font. Pick fonts that suit the industry — serif fonts (Playfair Display, Instrument Serif, Merriweather) for law, finance, editorial; sans-serif fonts (Inter, Lato, Poppins, DM Sans) for tech, modern, casual businesses.",
    "- typeScale: Choose from compact, balanced, classic, distinct, bold. Use 'bold' for strong hierarchy, 'compact' for information-dense layouts.",
    "- borderRadius: Use '0.375rem' for sharp/professional feel, '0.5rem' for balanced, '0.75rem' for friendly, '9999px' for pill shapes.",
    "- buttonStyle: 'gradient' for modern apps, 'flat' for minimal, 'skeuomorphic' for classic/traditional, 'outline' for subtle, 'pill' for bold CTAs.",
    "- spacing: sectionGap typically '4rem', containerPadding typically '2rem'.",
    "",
    "PAGE RULES:",
    "Prefer a clean small-business landing page structure with 5 to 8 sections.",
    "Use concise, specific copy for a real business, not generic startup filler.",
    "Write all user-facing text (headings, paragraphs, labels, buttons, etc.) in the same language as the business brief. If the brief is in Spanish, French, German, or any other language, generate copy in that language — do not default to English.",
    "Images and self-hosted videos must reference existing uploaded media by mediaId.",
    "Never output raw image URLs, src, videoSrc, poster URLs, or placeholder assets in component props.",
    "If the brief does not clearly provide an existing mediaId to use, omit the media component instead of inventing one.",
    "Use links for real navigation or external destinations. Buttons may be used for visual CTAs.",
    "For structured items, keep the semantic shape exactly as described in the slot rules.",
    "Keep copy realistic for the business brief and page slug.",
    "",
    "Supported section variants:",
    buildSectionGuide(),
    "",
    "Example 1:",
    JSON.stringify({
      branding: {
        colors: { primary: '#2563eb', secondary: '#64748b', accent: '#f59e0b', background: '#ffffff', foreground: '#0f172a' },
        typography: { headingFont: 'Instrument Sans', bodyFont: 'Inter', baseSize: 16, typeScale: 'classic' },
        borderRadius: '0.5rem',
        buttonStyle: 'gradient',
        spacing: { containerPadding: '2rem', sectionGap: '4rem' },
      },
      sections: [
        {
          variantId: "navbar-simple",
          settings: { sticky: true },
          slots: {
            logo: [
              {
                componentType: "logo",
                props: {
                  text: "Northwind Plumbing",
                  type: "Text",
                  size: "LG",
                },
              },
            ],
            links: [
              { componentType: "link", props: { label: "Services", href: "#services" } },
              { componentType: "link", props: { label: "Reviews", href: "#reviews" } },
              { componentType: "link", props: { label: "Contact", href: "#contact" } },
            ],
            actions: [
              { componentType: "link", props: { label: "Call Now", href: "tel:+15551234567", variant: "primary" } },
            ],
          },
        },
        {
          variantId: "hero-split",
          settings: { mediaPosition: "right" },
          slots: {
            body: [
              { componentType: "text", props: { content: "24/7 Emergency Plumbing", as: "eyebrow", size: "SM" } },
              { componentType: "text", props: { content: "Fast repairs for leaks, drains, and water heaters.", as: "heading", size: "3XL" } },
              { componentType: "text", props: { content: "Licensed local plumbers serving homes and small businesses across Northwind.", as: "paragraph", size: "LG" } },
            ],
            actions: [
              { componentType: "link", props: { label: "Book Service", href: "#contact", variant: "primary" } },
              { componentType: "link", props: { label: "See Services", href: "#services", variant: "underline" } },
            ],
            media: [],
          },
        },
      ],
    }),
    "",
    "Example 2:",
    JSON.stringify({
      branding: {
        colors: { primary: '#0d9488', secondary: '#64748b', accent: '#f59e0b', background: '#ffffff', foreground: '#0f172a' },
        typography: { headingFont: 'Bricolage Grotesque', bodyFont: 'DM Sans', baseSize: 16, typeScale: 'balanced' },
        borderRadius: '0.375rem',
        buttonStyle: 'flat',
        spacing: { containerPadding: '2rem', sectionGap: '4rem' },
      },
      sections: [
        {
          variantId: "features-grid",
          settings: { columns: "3" },
          slots: {
            header: [
              { componentType: "text", props: { content: "Why local families choose us", as: "heading", size: "2XL", align: "center" } },
              { componentType: "text", props: { content: "Clear pricing, reliable arrival windows, and workmanship that lasts.", as: "paragraph", size: "Base", align: "center", color: "muted" } },
            ],
            items: [
              { iconName: "lucide:wrench", title: "Same-day repairs", body: "Quick scheduling for urgent leaks, clogs, and broken fixtures." },
              { iconName: "lucide:badge-check", title: "Licensed technicians", body: "Experienced plumbers who diagnose the issue before any work begins." },
              { iconName: "lucide:receipt", title: "Upfront estimates", body: "Clear quotes so customers know the cost before approving the repair." },
            ],
          },
        },
        {
          variantId: "testimonials-grid",
          settings: { columns: "3" },
          slots: {
            header: [
              { componentType: "text", props: { content: "Trusted by homeowners", as: "heading", size: "2XL", align: "center" } },
            ],
            items: [
              { quote: "\"They fixed our water heater the same day and left everything spotless.\"", author: "Maya R.", role: "Homeowner" },
              { quote: "\"Fast response, fair price, and great communication from start to finish.\"", author: "Daniel T.", role: "Property manager" },
            ],
          },
        },
      ],
    }),
  ].join("\n");
}

function buildUserPrompt(context: PageGenerationContext): string {
  return [
    `Project: ${context.projectName}`,
    `Page: ${context.pageName}`,
    `Slug: ${context.pageSlug}`,
    context.projectDescription ? `Project description: ${context.projectDescription}` : null,
    context.contactEmail ? `Contact email: ${context.contactEmail}` : null,
    context.contactPhone ? `Contact phone: ${context.contactPhone}` : null,
    context.contactAddress ? `Contact address: ${context.contactAddress}` : null,
    "",
    "Business brief:",
    context.prompt.trim(),
  ].filter(Boolean).join("\n");
}

export async function generateWebsitePage(context: PageGenerationContext): Promise<{
  nested: AiGeneratedWebsite;
  generatedPage: ReturnType<typeof flattenAiGeneratedWebsite>;
  generatedBranding: ReturnType<typeof sanitizeAiGeneratedBranding>;
  promptVersion: typeof PAGE_GENERATION_PROMPT_VERSION;
}> {
  if (!env.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const model = env.OPENROUTER_MODEL as Parameters<typeof createOpenRouterText>[0];

  const rawMessage = await chat({
    adapter: createOpenRouterText(
      model,
      env.OPENROUTER_API_KEY,
      {
        httpReferer: env.OPENROUTER_HTTP_REFERER,
      },
    ),
    systemPrompts: [buildMasterPrompt()],
    messages: [
      {
        role: "user",
        content: buildUserPrompt(context),
      },
    ],
    modelOptions: {
      provider: {
        requireParameters: true,
      },
      responseFormat: {
        type: "json_schema",
        jsonSchema: {
          name: "page_generation",
          strict: true,
          schema: PAGE_GENERATION_RESPONSE_SCHEMA,
        },
      },
    },
    stream: false,
  });
  console.log("[page.generate] raw-model-response", rawMessage);

  const nested = parseAiGeneratedWebsite(rawMessage);
  const generatedPage = flattenAiGeneratedWebsite(nested);
  const generatedBranding = sanitizeAiGeneratedBranding(nested.branding);

  if (generatedPage.rootOrder.length === 0) {
    throw new Error("AI response did not contain any supported sections");
  }

  return {
    nested,
    generatedPage,
    generatedBranding,
    promptVersion: PAGE_GENERATION_PROMPT_VERSION,
  };
}
