import { describe, expect, test } from "bun:test";

import {
  buildAiGenerationResponseSchema,
  flattenAiGeneratedSections,
  flattenAiGeneratedWebsite,
  getAiGenerationSectionManifest,
  type AiGeneratedWebsite,
} from "./page-generation-schema";

const branding = {
  colors: {
    primary: "#2563eb",
    secondary: "#64748b",
    accent: "#f59e0b",
    background: "#ffffff",
    foreground: "#0f172a",
  },
  typography: {
    headingFont: "Instrument Sans",
    bodyFont: "Inter",
    baseSize: 16,
    typeScale: "classic",
  },
  borderRadius: "0.5rem",
  buttonStyle: "gradient",
  spacing: {
    containerPadding: "2rem",
    sectionGap: "4rem",
  },
} satisfies AiGeneratedWebsite["branding"];

describe("page generation schema", () => {
  test("builds the AI variant enum from editor content definitions", () => {
    const manifest = getAiGenerationSectionManifest();
    const schema = buildAiGenerationResponseSchema();
    const variantEnum = schema.properties.sections.items.properties.variantId.enum;

    expect(manifest.map((section) => section.variantId)).toContain("hero-centered");
    expect(manifest.map((section) => section.variantId)).toContain("features-cards");
    expect(variantEnum).toEqual(manifest.map((section) => section.variantId));

    const required = schema.required;
    expect(required).toContain("header");
    expect(required).toContain("footer");
    expect(required).toContain("sections");
    expect(required).toContain("branding");
  });

  test("compiles an AI page plan into canonical section and atom nodes", () => {
    const result = flattenAiGeneratedWebsite({
      branding,
      header: null,
      sections: [
        {
          variantId: "hero-centered",
          props: {},
          slots: {
            content: [
              {
                atomType: "text",
                props: {
                  content: "Local accounting without the paperwork headache",
                  as: "heading",
                  size: "2xl",
                },
              },
            ],
            actions: [
              {
                atomType: "button",
                props: {
                  label: "Book a consultation",
                  href: "#contact",
                },
              },
            ],
          },
        },
        {
          variantId: "features-cards",
          props: {},
          slots: {
            cards: [
              {
                atomType: "cards",
                props: {
                  items: [
                    {
                      title: "Monthly bookkeeping",
                      body: "Clear reports and reconciliations for owner-led businesses.",
                    },
                  ],
                },
              },
            ],
          },
        },
      ],
      footer: null,
    });

    const page = result.page;

    expect(page.rootOrder).toHaveLength(2);

    const hero = page.nodes[page.rootOrder[0]!];
    expect(hero?.type).toBe("section");
    expect(hero).toMatchObject({
      type: "section",
      variantId: "hero-centered",
    });

    if (hero?.type !== "section") {
      throw new Error("Expected hero section");
    }

    const heading = page.nodes[hero.slots.content![0]!];
    expect(heading).toMatchObject({
      type: "atom",
      atomType: "text",
      parentId: hero.id,
      slotName: "content",
      props: {
        content: "Local accounting without the paperwork headache",
      },
    });

    const features = page.nodes[page.rootOrder[1]!];
    if (features?.type !== "section") {
      throw new Error("Expected features section");
    }

    const cards = page.nodes[features.slots.cards![0]!];
    expect(cards).toMatchObject({
      type: "atom",
      atomType: "cards",
    });
    expect((cards?.props.items as unknown[])).toHaveLength(1);
  });

  test("drops atoms that are not accepted by a slot", () => {
    const result = flattenAiGeneratedWebsite({
      branding,
      header: null,
      sections: [
        {
          variantId: "hero-centered",
          props: {},
          slots: {
            content: [
              { atomType: "button", props: { label: "Invalid here" } },
              { atomType: "text", props: { content: "Valid text" } },
            ],
          },
        },
      ],
      footer: null,
    });

    const hero = result.page.nodes[result.page.rootOrder[0]!];
    if (hero?.type !== "section") {
      throw new Error("Expected hero section");
    }

    expect(hero.slots.content).toHaveLength(1);
    expect(result.page.nodes[hero.slots.content![0]!]).toMatchObject({
      type: "atom",
      atomType: "text",
    });
  });

  test("flattens header and footer sections separately", () => {
    const result = flattenAiGeneratedWebsite({
      branding,
      header: [
        {
          variantId: "navbar-centered",
          props: {},
          slots: {
            logo: [{ atomType: "logo", props: { text: "Test Biz" } }],
            links: [
              { atomType: "link", props: { label: "Home", href: "#" } },
            ],
            actions: [],
          },
        },
      ],
      sections: [
        {
          variantId: "hero-centered",
          props: {},
          slots: {
            content: [{ atomType: "text", props: { content: "Hello" } }],
            actions: [],
          },
        },
      ],
      footer: [
        {
          variantId: "footer-simple",
          props: {},
          slots: {
            brand: [{ atomType: "logo", props: { text: "Test Biz" } }],
            description: [],
            links: [],
            legal: [{ atomType: "text", props: { content: "© 2025" } }],
            utilityLinks: [],
          },
        },
      ],
    });

    expect(result.header).not.toBeNull();
    expect(result.header!.rootOrder).toHaveLength(1);
    expect(result.footer).not.toBeNull();
    expect(result.footer!.rootOrder).toHaveLength(1);
    expect(result.page.rootOrder).toHaveLength(1);
  });

  test("flattenAiGeneratedSections works independently", () => {
    const flat = flattenAiGeneratedSections([
      {
        variantId: "hero-centered",
        props: {},
        slots: {
          content: [
            { atomType: "text", props: { content: "Header hero", as: "heading" } },
          ],
          actions: [],
        },
      },
    ]);

    expect(flat.rootOrder).toHaveLength(1);
    const heroId = flat.rootOrder[0]!;
    expect(flat.nodes[heroId]).toMatchObject({
      type: "section",
      variantId: "hero-centered",
    });
  });
});
