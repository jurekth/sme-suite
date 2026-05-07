import { describe, expect, test } from "bun:test";

import {
  buildAiGenerationResponseSchema,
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
  });

  test("compiles an AI page plan into canonical section and atom nodes", () => {
    const page = flattenAiGeneratedWebsite({
      branding,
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
    });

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
    const page = flattenAiGeneratedWebsite({
      branding,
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
    });

    const hero = page.nodes[page.rootOrder[0]!];
    if (hero?.type !== "section") {
      throw new Error("Expected hero section");
    }

    expect(hero.slots.content).toHaveLength(1);
    expect(page.nodes[hero.slots.content![0]!]).toMatchObject({
      type: "atom",
      atomType: "text",
    });
  });
});
