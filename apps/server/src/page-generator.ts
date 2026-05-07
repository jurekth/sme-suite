import { chat } from "@tanstack/ai";
import { createOpenRouterText } from "@tanstack/ai-openrouter";
import { env } from "@sme-suite/env/server";
import {
  buildAiGenerationResponseSchema,
  buildAiGenerationSectionGuide,
  flattenAiGeneratedWebsite,
  parseAiGeneratedWebsite,
  sanitizeAiGeneratedBranding,
  type AiGeneratedWebsite,
} from "./page-generation-schema";

export const PAGE_GENERATION_PROMPT_VERSION = 4 as const;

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

function buildMasterPrompt(): string {
  return [
    "You generate website-builder page plans for SME Suite.",
    "Return raw JSON only.",
    "Do not wrap the response in markdown code fences.",
    "Do not add commentary before or after the JSON.",
    "Use this shape exactly: { \"branding\": { \"colors\": { \"primary\": hex, \"secondary\": hex, \"accent\": hex, \"background\": hex, \"foreground\": hex }, \"typography\": { \"headingFont\": string, \"bodyFont\": string, \"baseSize\": number, \"typeScale\": string }, \"borderRadius\": string, \"buttonStyle\": string, \"spacing\": { \"containerPadding\": string, \"sectionGap\": string } }, \"sections\": [ { \"variantId\": string, \"props\": object, \"slots\": { [slotName]: [ { \"atomType\": string, \"props\": object } ] } } ] }.",
    "Do not generate ids, uuids, parent ids, node references, or flat node maps.",
    "Never invent unsupported section variants, slot names, atom types, or raw media URLs.",
    "",
    "BRANDING RULES:",
    "Generate a \"branding\" object that visually matches the business personality described in the brief.",
    "- Colors: choose a cohesive 5-color hex palette with accessible foreground/background contrast.",
    "- Typography: headingFont must be one of: 'Instrument Sans', 'Bricolage Grotesque', 'Space Grotesk', 'Syne', 'Oswald', 'Playfair Display', 'Instrument Serif'.",
    "- Typography: bodyFont must be one of: 'Inter', 'DM Sans', 'Plus Jakarta Sans', 'Nunito Sans', 'Source Sans 3', 'Lato', 'Poppins', 'Outfit', 'Merriweather'.",
    "- typeScale must be one of compact, balanced, classic, distinct, bold.",
    "- buttonStyle must be one of gradient, flat, skeuomorphic, outline, pill.",
    "- spacing.sectionGap is typically '4rem'; spacing.containerPadding is typically '2rem'.",
    "",
    "PAGE RULES:",
    "Prefer a clean small-business page structure with 4 to 7 sections.",
    "Use concise, specific copy for a real business, not generic startup filler.",
    "Write all user-facing text in the same language as the business brief.",
    "Images and self-hosted videos must reference existing uploaded media by mediaId.",
    "Never output src, mediaUrl, videoSrc, poster, posterUrl, or placeholder asset URLs.",
    "If the brief does not clearly provide an existing mediaId to use, omit image and video atoms.",
    "Use atomType 'cards' for feature/service grids. Its props.items must be simplified objects with title, body, optional eyebrow, optional ctaLabel, and optional ctaHref.",
    "Use atomType 'testimonials' for review grids. Its props.items must be simplified objects with quote, author, and role.",
    "Text atoms use props like { content, as: 'heading' | 'paragraph' | 'eyebrow', size, align, pretty }.",
    "Button and link atoms use props like { label, href, variant, size }.",
    "Keep copy realistic for the business brief and page slug.",
    "",
    "Supported section variants and slots are generated from the live editor registry:",
    buildAiGenerationSectionGuide(),
    "",
    "Example:",
    JSON.stringify({
      branding: {
        colors: { primary: "#2563eb", secondary: "#64748b", accent: "#f59e0b", background: "#ffffff", foreground: "#0f172a" },
        typography: { headingFont: "Instrument Sans", bodyFont: "Inter", baseSize: 16, typeScale: "classic" },
        borderRadius: "0.5rem",
        buttonStyle: "gradient",
        spacing: { containerPadding: "2rem", sectionGap: "4rem" },
      },
      sections: [
        {
          variantId: "navbar-centered",
          props: {},
          slots: {
            logo: [{ atomType: "logo", props: { text: "Northwind Plumbing", type: "Text", size: "LG" } }],
            links: [
              { atomType: "link", props: { label: "Services", href: "#services" } },
              { atomType: "link", props: { label: "Reviews", href: "#reviews" } },
              { atomType: "link", props: { label: "Contact", href: "#contact" } },
            ],
            actions: [{ atomType: "button", props: { label: "Call Now", href: "tel:+15551234567", variant: "primary" } }],
          },
        },
        {
          variantId: "hero-split",
          props: {},
          slots: {
            content: [
              { atomType: "text", props: { content: "24/7 Emergency Plumbing", as: "eyebrow", size: "SM" } },
              { atomType: "text", props: { content: "Fast repairs for leaks, drains, and water heaters.", as: "heading", size: "2xl", pretty: true } },
              { atomType: "text", props: { content: "Licensed local plumbers serving homes and small businesses across Northwind.", as: "paragraph", size: "LG" } },
            ],
            actions: [
              { atomType: "button", props: { label: "Book Service", href: "#contact", variant: "primary" } },
              { atomType: "link", props: { label: "See Services", href: "#services", variant: "underline" } },
            ],
            media: [],
          },
        },
        {
          variantId: "features-cards",
          props: {},
          slots: {
            content: [
              { atomType: "text", props: { content: "Why local families choose us", as: "heading", size: "xl", align: "center" } },
              { atomType: "text", props: { content: "Clear pricing, reliable arrival windows, and workmanship that lasts.", as: "paragraph", size: "Base", align: "center" } },
            ],
            cards: [
              {
                atomType: "cards",
                props: {
                  columns: "3",
                  items: [
                    { eyebrow: "Fast support", title: "Same-day repairs", body: "Quick scheduling for urgent leaks, clogs, and broken fixtures.", ctaLabel: "View services", ctaHref: "#services" },
                    { eyebrow: "Qualified team", title: "Licensed technicians", body: "Experienced plumbers who diagnose the issue before any work begins.", ctaLabel: "Meet the team", ctaHref: "#about" },
                    { eyebrow: "Transparent", title: "Upfront estimates", body: "Clear quotes so customers know the cost before approving the repair.", ctaLabel: "Request a quote", ctaHref: "#contact" },
                  ],
                },
              },
            ],
          },
        },
        {
          variantId: "testimonials-grid",
          props: {},
          slots: {
            content: [{ atomType: "text", props: { content: "Trusted by homeowners", as: "heading", size: "xl", align: "center" } }],
            testimonials: [
              {
                atomType: "testimonials",
                props: {
                  columns: "3",
                  items: [
                    { quote: "They fixed our water heater the same day and left everything spotless.", author: "Maya R.", role: "Homeowner" },
                    { quote: "Fast response, fair price, and great communication from start to finish.", author: "Daniel T.", role: "Property manager" },
                  ],
                },
              },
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
          schema: buildAiGenerationResponseSchema(),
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
