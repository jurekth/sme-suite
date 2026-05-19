import type { ComponentType } from "react";
import {
    FooterSimple,
    FeaturesCards,
    GalleryFeatured,
    GalleryGrid,
    HeroCentered,
    HeroSplit,
    HeroTextSplit,
    MediaImage,
    NavbarCentered,
    ContactForm,
    TestimonialsGrid,
    type ContactFormSectionProps,
    type FooterSimpleSectionProps,
    type FeaturesCardsSectionProps,
    type GalleryFeaturedSectionProps,
    type GalleryGridSectionProps,
    type HeroCenteredSectionProps,
    type HeroSplitSectionProps,
    type HeroTextSplitSectionProps,
    type MediaImageSectionProps,
    type NavbarCenteredSectionProps,
    type SectionSurfaceBaseProps,
    type TestimonialsGridSectionProps,
} from "./../sections";
import {
    createAtom,
    type AtomDraft,
    type AtomSeed,
    type AtomType,
} from "./atom";
import { createCardsAtomItem } from "../atoms/CardsAtom";
import { createGalleryAtomItem } from "../atoms/GalleryAtom";
import { createTestimonialsAtomItem } from "../atoms/TestimonialsAtom";

export type SectionBaseProps = SectionSurfaceBaseProps;

export type SectionBasePropKey = keyof SectionBaseProps;

export type SlotDefinition = {
    name: string;
    label?: string;
    accepts: readonly AtomType[];
    maxItems?: number;
    defaultAtoms?: readonly AtomSeed[];
};

export type SectionEntry<
    TStoredProps extends object,
    TComponent extends ComponentType<any>,
    BaseKeys extends readonly SectionBasePropKey[] = [],
> = {
    component: TComponent;
    defaultProps: Partial<TStoredProps>;
    baseProps?: BaseKeys;
    label: string;
    slots?: readonly SlotDefinition[];
};

type SupportedBaseKeys<TStoredProps extends object> =
    readonly Extract<keyof TStoredProps, SectionBasePropKey>[];

type AnySectionEntry = SectionEntry<object, ComponentType<any>, readonly SectionBasePropKey[]>;
type SectionRegistryShape = Record<string, Record<string, AnySectionEntry>>;

export function defineSectionEntry<
    TStoredProps extends object,
    TComponent extends ComponentType<any> = ComponentType<any>,
    const BaseKeys extends SupportedBaseKeys<TStoredProps> = [],
>(entry: SectionEntry<TStoredProps, TComponent, BaseKeys>) {
    return entry;
}

export const sectionRegistry = {
    hero: {
        centered: defineSectionEntry<HeroCenteredSectionProps, typeof HeroCentered, ["fullHeight", "sectionSpacingTop", "sectionSpacingBottom"]>({
            component: HeroCentered,
            defaultProps: {
                fullHeight: false,
                sectionSpacingTop: "xl",
                sectionSpacingBottom: "xl",
            },
            baseProps: ["fullHeight", "sectionSpacingTop", "sectionSpacingBottom"] as const,
            label: "Hero",
            slots: [
                {
                    name: "content",
                    label: "Content",
                    accepts: ["text"],
                    maxItems: 4,
                    defaultAtoms: [
                        {
                            atomType: "text",
                            props: {
                                content: "Announcing our next round of funding.",
                                as: "eyebrow",
                                size: "Base",
                                align: "center",
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "Data to enrich your online business",
                                as: "heading",
                                size: "2xl",
                                align: "center",
                                pretty: true,
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "Anim aute id magna aliqua ad ad non deserunt sunt. Qui irure qui lorem cupidatat commodo. Elit sunt amet fugiat veniam occaecat.",
                                as: "paragraph",
                                size: "LG",
                                align: "center",
                                pretty: true,
                            },
                        },
                    ],
                },
                {
                    name: "actions",
                    label: "Actions",
                    accepts: ["button", "link"],
                    maxItems: 3,
                    defaultAtoms: [
                        {
                            atomType: "button",
                            props: {
                                label: "Get started",
                                variant: "primary",
                            },
                        },
                        {
                            atomType: "link",
                            props: {
                                label: "Learn more",
                                href: "#",
                                variant: "default",
                            },
                        },
                    ],
                },
            ],
        }),
        split: defineSectionEntry<HeroSplitSectionProps, typeof HeroSplit, ["fullHeight"]>({
            component: HeroSplit,
            defaultProps: {
                fullHeight: false,
            },
            baseProps: ["fullHeight"] as const,
            label: "Hero Split",
            slots: [
                {
                    name: "content",
                    label: "Content",
                    accepts: ["text"],
                    maxItems: 4,
                    defaultAtoms: [
                        {
                            atomType: "text",
                            props: {
                                content: "Announcing our next round of funding.",
                                as: "eyebrow",
                                size: "Base",
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "Data to enrich your online business",
                                as: "heading",
                                size: "2xl",
                                pretty: true,
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "Anim aute id magna aliqua ad ad non deserunt sunt. Qui irure qui lorem cupidatat commodo. Elit sunt amet fugiat veniam occaecat.",
                                as: "paragraph",
                                size: "LG",
                                pretty: true,
                            },
                        },
                    ],
                },
                {
                    name: "actions",
                    label: "Actions",
                    accepts: ["button", "link"],
                    maxItems: 3,
                    defaultAtoms: [
                        {
                            atomType: "button",
                            props: {
                                label: "Get started",
                            },
                        },
                        {
                            atomType: "link",
                            props: {
                                label: "Learn more",
                                href: "#",
                            },
                        },
                    ],
                },
                {
                    name: "media",
                    label: "Media",
                    accepts: ["image", "video", "gallery"],
                    maxItems: 1,
                    defaultAtoms: [
                        {
                            atomType: "image",
                            props: {
                                alt: "Placeholder hero image",
                                aspectRatio: "4/3",
                            },
                        },
                    ],
                },
            ],
        }),
        "split-copy": defineSectionEntry<HeroTextSplitSectionProps, typeof HeroTextSplit, ["fullHeight", "sectionSpacingTop", "sectionSpacingBottom"]>({
            component: HeroTextSplit,
            defaultProps: {
                fullHeight: false,
                sectionSpacingTop: "xl",
                sectionSpacingBottom: "xl",
            },
            baseProps: ["fullHeight", "sectionSpacingTop", "sectionSpacingBottom"] as const,
            label: "Hero Text Split",
            slots: [
                {
                    name: "heading",
                    label: "Heading",
                    accepts: ["text"],
                    maxItems: 1,
                    defaultAtoms: [
                        {
                            atomType: "text",
                            props: {
                                content: "Build a website that turns visitors into customers",
                                as: "heading",
                                size: "2xl",
                                pretty: true,
                            },
                        },
                    ],
                },
                {
                    name: "actions",
                    label: "Actions",
                    accepts: ["button", "link"],
                    maxItems: 3,
                    defaultAtoms: [
                        {
                            atomType: "button",
                            props: {
                                label: "Get started",
                            },
                        },
                        {
                            atomType: "link",
                            props: {
                                label: "Learn more",
                                href: "#",
                            },
                        },
                    ],
                },
                {
                    name: "body",
                    label: "Body",
                    accepts: ["text"],
                    maxItems: 1,
                    defaultAtoms: [
                        {
                            atomType: "text",
                            props: {
                                content: "Bring your services, proof points, and next steps into one clear presence that helps customers understand what you do and why they should get in touch.",
                                as: "paragraph",
                                size: "LG",
                                pretty: true,
                            },
                        },
                    ],
                },
            ],
        }),
    },
    features: {
        cards: defineSectionEntry<FeaturesCardsSectionProps, typeof FeaturesCards, ["sectionSpacingTop", "sectionSpacingBottom"]>({
            component: FeaturesCards,
            defaultProps: {
                sectionSpacingTop: "large",
                sectionSpacingBottom: "large",
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"] as const,
            label: "Features",
            slots: [
                {
                    name: "content",
                    label: "Content",
                    accepts: ["text"],
                    maxItems: 4,
                    defaultAtoms: [
                        {
                            atomType: "text",
                            props: {
                                content: "Features",
                                as: "eyebrow",
                                size: "Base",
                                align: "center",
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "Explain a complex offer with a single configurable card grid",
                                as: "heading",
                                size: "lg",
                                align: "center",
                                pretty: true,
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "The section controls spacing and structure, while the cards atom owns the card list, columns, and content.",
                                as: "paragraph",
                                size: "LG",
                                align: "center",
                                pretty: true,
                            },
                        },
                    ],
                },
                {
                    name: "cards",
                    label: "Cards",
                    accepts: ["cards"],
                    maxItems: 1,
                    defaultAtoms: [
                        {
                            atomType: "cards",
                            props: {
                                columns: "3",
                                gap: "md",
                                align: "left",
                                variant: "elevated",
                                items: [
                                    createCardsAtomItem({
                                        eyebrow: { content: "Fast setup" },
                                        title: { content: "Launch faster" },
                                        body: { content: "Start from opinionated building blocks so you spend time refining the offer instead of assembling basic layout pieces." },
                                        cta: { label: "Explore", href: "#" },
                                    }, "card-1"),
                                    createCardsAtomItem({
                                        eyebrow: { content: "Clear structure" },
                                        title: { content: "Simplify offers" },
                                        body: { content: "Use grouped cards to explain services, deliverables, or workflows in a way that stays easy to scan on any screen size." },
                                        cta: { label: "View details", href: "#" },
                                    }, "card-2"),
                                    createCardsAtomItem({
                                        eyebrow: { content: "Stronger conversion" },
                                        title: { content: "Guide action" },
                                        body: { content: "Pair a strong headline with supporting copy and an optional CTA so feature grids can carry real commercial weight." },
                                        cta: { label: "See how", href: "#" },
                                    }, "card-3"),
                                ],
                            },
                        },
                    ],
                },
            ],
        }),
    },
    gallery: {
        grid: defineSectionEntry<GalleryGridSectionProps, typeof GalleryGrid, ["sectionSpacingTop", "sectionSpacingBottom"]>({
            component: GalleryGrid,
            defaultProps: {
                sectionSpacingTop: "large",
                sectionSpacingBottom: "large",
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"] as const,
            label: "Gallery",
            slots: [
                {
                    name: "content",
                    label: "Content",
                    accepts: ["text"],
                    maxItems: 4,
                    defaultAtoms: [
                        {
                            atomType: "text",
                            props: {
                                content: "Gallery",
                                as: "eyebrow",
                                size: "Base",
                                align: "center",
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "Show the work customers want to inspect",
                                as: "heading",
                                size: "lg",
                                align: "center",
                                pretty: true,
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "Use a structured gallery to present recent projects, locations, team moments, or product details with clear captions.",
                                as: "paragraph",
                                size: "LG",
                                align: "center",
                                pretty: true,
                            },
                        },
                    ],
                },
                {
                    name: "gallery",
                    label: "Gallery",
                    accepts: ["gallery"],
                    maxItems: 1,
                    defaultAtoms: [
                        {
                            atomType: "gallery",
                            props: {
                                columns: "4",
                                gap: "md",
                                variant: "clean",
                                items: [
                                    createGalleryAtomItem({
                                        image: { alt: "Gallery image 1" },
                                        caption: { content: "Project detail" },
                                    }, "gallery-1"),
                                    createGalleryAtomItem({
                                        image: { alt: "Gallery image 2" },
                                        caption: { content: "Customer experience" },
                                    }, "gallery-2"),
                                    createGalleryAtomItem({
                                        image: { alt: "Gallery image 3" },
                                        caption: { content: "Finished result" },
                                    }, "gallery-3"),
                                    createGalleryAtomItem({
                                        image: { alt: "Gallery image 4" },
                                        caption: { content: "Behind the scenes" },
                                    }, "gallery-4"),
                                ],
                            },
                        },
                    ],
                },
            ],
        }),
        featured: defineSectionEntry<GalleryFeaturedSectionProps, typeof GalleryFeatured, ["sectionSpacingTop", "sectionSpacingBottom"]>({
            component: GalleryFeatured,
            defaultProps: {
                sectionSpacingTop: "large",
                sectionSpacingBottom: "large",
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"] as const,
            label: "Featured Gallery",
            slots: [
                {
                    name: "content",
                    label: "Content",
                    accepts: ["text"],
                    maxItems: 4,
                    defaultAtoms: [
                        {
                            atomType: "text",
                            props: {
                                content: "Featured Work",
                                as: "eyebrow",
                                size: "Base",
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "Put your strongest proof in context",
                                as: "heading",
                                size: "lg",
                                pretty: true,
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "Pair a concise story with a focused gallery so visitors can quickly see the quality and range of your work.",
                                as: "paragraph",
                                size: "LG",
                                pretty: true,
                            },
                        },
                    ],
                },
                {
                    name: "gallery",
                    label: "Gallery",
                    accepts: ["gallery"],
                    maxItems: 1,
                    defaultAtoms: [
                        {
                            atomType: "gallery",
                            props: {
                                columns: "2",
                                gap: "md",
                                variant: "framed",
                                items: [
                                    createGalleryAtomItem({
                                        image: { alt: "Featured gallery image 1" },
                                        caption: { content: "Signature project" },
                                    }, "gallery-1"),
                                    createGalleryAtomItem({
                                        image: { alt: "Featured gallery image 2" },
                                        caption: { content: "Client-ready detail" },
                                    }, "gallery-2"),
                                    createGalleryAtomItem({
                                        image: { alt: "Featured gallery image 3" },
                                        caption: { content: "Process highlight" },
                                    }, "gallery-3"),
                                ],
                            },
                        },
                    ],
                },
            ],
        }),
    },
    media: {
        image: defineSectionEntry<MediaImageSectionProps, typeof MediaImage, ["sectionSpacingTop", "sectionSpacingBottom"]>({
            component: MediaImage,
            defaultProps: {
                sectionSpacingTop: "large",
                sectionSpacingBottom: "large",
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"] as const,
            label: "Image",
            slots: [
                {
                    name: "media",
                    label: "Image",
                    accepts: ["image", "gallery"],
                    maxItems: 1,
                    defaultAtoms: [
                        {
                            atomType: "image",
                            props: {
                                alt: "Placeholder media image",
                                aspectRatio: "16/9",
                                objectFit: "cover",
                                rounded: "none",
                                width: "full",
                            },
                        },
                    ],
                },
            ],
        }),
    },
    navbar: {
        centered: defineSectionEntry<NavbarCenteredSectionProps>({
            component: NavbarCentered,
            defaultProps: {},
            label: "Navbar",
            slots: [
                {
                    name: "logo",
                    label: "Logo",
                    accepts: ["logo", "text", "image"],
                    maxItems: 1,
                    defaultAtoms: [
                        {
                            atomType: "logo",
                            props: {
                                text: "Studio North",
                                type: "Text",
                                size: "LG",
                            },
                        },
                    ],
                },
                {
                    name: "links",
                    label: "Links",
                    accepts: ["link"],
                    maxItems: 4,
                    defaultAtoms: [
                        { atomType: "link", props: { label: "Services", href: "#" } },
                        { atomType: "link", props: { label: "Work", href: "#" } },
                        { atomType: "link", props: { label: "Pricing", href: "#" } },
                    ],
                },
                {
                    name: "actions",
                    label: "Actions",
                    accepts: ["button", "link"],
                    maxItems: 2,
                    defaultAtoms: [
                        {
                            atomType: "button",
                            props: {
                                label: "Start project",
                            },
                        },
                    ],
                },
            ],
        }),
    },
    testimonials: {
        grid: defineSectionEntry<TestimonialsGridSectionProps, typeof TestimonialsGrid, ["sectionSpacingTop", "sectionSpacingBottom"]>({
            component: TestimonialsGrid,
            defaultProps: {
                sectionSpacingTop: "large",
                sectionSpacingBottom: "large",
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"] as const,
            label: "Testimonials",
            slots: [
                {
                    name: "content",
                    label: "Content",
                    accepts: ["text"],
                    maxItems: 4,
                    defaultAtoms: [
                        {
                            atomType: "text",
                            props: {
                                content: "Testimonials",
                                as: "eyebrow",
                                size: "Base",
                                align: "center",
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "Trusted by teams that need a site that actually converts",
                                as: "heading",
                                size: "lg",
                                align: "center",
                                pretty: true,
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "A clean, credible presence helps small businesses turn attention into enquiries, bookings, and repeat customers.",
                                as: "paragraph",
                                size: "LG",
                                align: "center",
                                pretty: true,
                            },
                        },
                    ],
                },
                {
                    name: "testimonials",
                    label: "Testimonials",
                    accepts: ["testimonials"],
                    maxItems: 1,
                    defaultAtoms: [
                        {
                            atomType: "testimonials",
                            props: {
                                columns: "3",
                                gap: "md",
                                align: "left",
                                variant: "card",
                                items: [
                                    createTestimonialsAtomItem({
                                        quote: { content: "The new site gave us a much sharper first impression. We started getting better-fit enquiries within the first two weeks." },
                                        author: { content: "Leah Warren" },
                                        role: { content: "Founder, Warren Studio" },
                                    }, "testimonial-1"),
                                    createTestimonialsAtomItem({
                                        quote: { content: "It finally feels like our online presence matches the quality of the work we deliver in person. That made sales conversations easier." },
                                        author: { content: "Daniel Kim" },
                                        role: { content: "Owner, Northline Build Co." },
                                    }, "testimonial-2"),
                                    createTestimonialsAtomItem({
                                        quote: { content: "The structure is simple, clear, and trustworthy. Customers find what they need faster and we spend less time explaining the basics." },
                                        author: { content: "Mina Patel" },
                                        role: { content: "Director, Elm Street Wellness" },
                                    }, "testimonial-3"),
                                ],
                            },
                        },
                    ],
                },
            ],
        }),
    },
    contact: {
        form: defineSectionEntry<ContactFormSectionProps, typeof ContactForm, ["sectionSpacingTop", "sectionSpacingBottom"]>({
            component: ContactForm,
            defaultProps: {
                sectionSpacingTop: "large",
                sectionSpacingBottom: "large",
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"] as const,
            label: "Contact Form",
            slots: [
                {
                    name: "content",
                    label: "Content",
                    accepts: ["text"],
                    maxItems: 4,
                    defaultAtoms: [
                        {
                            atomType: "text",
                            props: {
                                content: "Contact",
                                as: "eyebrow",
                                size: "Base",
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "Get in touch",
                                as: "heading",
                                size: "lg",
                                pretty: true,
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "Send a message and we will get back to you soon.",
                                as: "paragraph",
                                size: "LG",
                                pretty: true,
                            },
                        },
                    ],
                },
            ],
        }),
    },
    footer: {
        simple: defineSectionEntry<FooterSimpleSectionProps, typeof FooterSimple, ["sectionSpacingTop", "sectionSpacingBottom"]>({
            component: FooterSimple,
            defaultProps: {
                sectionSpacingTop: "medium",
                sectionSpacingBottom: "medium",
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"] as const,
            label: "Footer",
            slots: [
                {
                    name: "brand",
                    label: "Brand",
                    accepts: ["logo", "text", "image"],
                    maxItems: 1,
                    defaultAtoms: [
                        {
                            atomType: "logo",
                            props: {
                                text: "Studio North",
                                type: "Text",
                                size: "LG",
                            },
                        },
                    ],
                },
                {
                    name: "description",
                    label: "Description",
                    accepts: ["text"],
                    maxItems: 2,
                    defaultAtoms: [
                        {
                            atomType: "text",
                            props: {
                                content: "A simpler way for small businesses to build a clear, credible online presence that turns attention into enquiries.",
                                as: "paragraph",
                                size: "Base",
                                pretty: true,
                            },
                        },
                    ],
                },
                {
                    name: "links",
                    label: "Links",
                    accepts: ["link"],
                    maxItems: 8,
                    defaultAtoms: [
                        { atomType: "link", props: { label: "Services", href: "#", variant: "muted" } },
                        { atomType: "link", props: { label: "Work", href: "#", variant: "muted" } },
                        { atomType: "link", props: { label: "Pricing", href: "#", variant: "muted" } },
                        { atomType: "link", props: { label: "Contact", href: "#", variant: "muted" } },
                    ],
                },
                {
                    name: "legal",
                    label: "Legal copy",
                    accepts: ["text"],
                    maxItems: 1,
                    defaultAtoms: [
                        {
                            atomType: "text",
                            props: {
                                content: "© 2026 Studio North. All rights reserved.",
                                as: "paragraph",
                                size: "SM",
                            },
                        },
                    ],
                },
                {
                    name: "utilityLinks",
                    label: "Utility links",
                    accepts: ["link"],
                    maxItems: 4,
                    defaultAtoms: [
                        { atomType: "link", props: { label: "Privacy", href: "#", variant: "muted" } },
                        { atomType: "link", props: { label: "Terms", href: "#", variant: "muted" } },
                    ],
                },
            ],
        }),
    },
} as const satisfies SectionRegistryShape;

type Registry = typeof sectionRegistry;

export type SectionType = keyof Registry;
export type VariantsOf<T extends SectionType> = Extract<keyof Registry[T], string>;

type EntryOf<T extends SectionType, V extends VariantsOf<T>> = Registry[T][V];
type EntryForVariantId<TVariantId extends SectionVariantId> =
    TVariantId extends `${infer TType}-${infer TVariant}`
    ? TType extends SectionType
    ? TVariant extends VariantsOf<TType>
    ? EntryOf<TType, TVariant>
    : never
    : never
    : never;

type PropsOfEntry<TEntry> =
    TEntry extends SectionEntry<infer TStoredProps, any, any>
    ? TStoredProps
    : never;

export type PropsOf<T extends SectionType, V extends VariantsOf<T>> =
    PropsOfEntry<EntryOf<T, V>>;

type RegistryEntry = {
    [T in SectionType]: Registry[T][VariantsOf<T>];
}[SectionType];

export type SectionProps = PropsOfEntry<RegistryEntry>;

export type SectionVariantId = {
    [T in SectionType]: `${T}-${VariantsOf<T>}`;
}[SectionType];

export type SectionVariantOption = {
    type: SectionType;
    variant: string;
    variantId: SectionVariantId;
    label: string;
};

export type SectionPropsOfVariantId<TVariantId extends SectionVariantId> =
    PropsOfEntry<EntryForVariantId<TVariantId>>;

export type Section = {
    id: string;
    type: "section";
    variantId: SectionVariantId;
    parentId: string | null;
    slotName: string | null;
    props: SectionProps;
    slots: Record<string, string[]>;
};

export type CreatedSection = {
    section: Section;
    atoms: AtomDraft[];
};

export function toVariantId<T extends SectionType>(
    type: T,
    variant: VariantsOf<T>,
): SectionVariantId {
    return `${type}-${variant}` as SectionVariantId;
}

export function fromVariantId(variantId: SectionVariantId): {
    type: SectionType;
    variant: string;
} {
    const [type, ...rest] = variantId.split("-");
    return { type: type as SectionType, variant: rest.join("-") };
}

export function getSectionVariantsForType(
    type: SectionType,
): SectionVariantOption[] {
    const variants = (sectionRegistry as SectionRegistryShape)[type] ?? {};

    return Object.entries(variants).map(([variant, entry]) => ({
        type,
        variant,
        variantId: `${type}-${variant}` as SectionVariantId,
        label: entry.label,
    }));
}

export function getRegistryEntry<TVariantId extends SectionVariantId>(
    variantId: TVariantId,
): EntryForVariantId<TVariantId> | null {
    const { type, variant } = fromVariantId(variantId);
    const entry = (sectionRegistry as SectionRegistryShape)[type]?.[variant];
    return (entry ?? null) as EntryForVariantId<TVariantId> | null;
}

export function getSectionBaseProps(
    variantId: SectionVariantId,
): readonly SectionBasePropKey[] {
    return getRegistryEntry(variantId)?.baseProps ?? [];
}

export function getSlotDefinitions(
    variantId: SectionVariantId,
): readonly SlotDefinition[] {
    return getRegistryEntry(variantId)?.slots ?? [];
}

export function getSlotDefinition(
    variantId: SectionVariantId,
    slotName: string,
): SlotDefinition | null {
    return getSlotDefinitions(variantId).find((slot) => slot.name === slotName) ?? null;
}

export function canAcceptAtomInSlot(
    variantId: SectionVariantId,
    slotName: string,
    atomType: AtomType,
): boolean {
    const slot = getSlotDefinition(variantId, slotName);

    if (!slot) return false;

    return slot.accepts.includes(atomType);
}

const generateId = (prefix: string) =>
    `${prefix}-${crypto.randomUUID()}`;

export function createSection<TVariantId extends SectionVariantId>(
    variantId: TVariantId,
    props?: Partial<SectionPropsOfVariantId<TVariantId>>,
): CreatedSection | null {
    const entry = getRegistryEntry(variantId);

    if (!entry) return null;

    const sectionId = generateId(variantId);
    const atoms: AtomDraft[] = [];
    const slots = Object.fromEntries(
        (entry.slots ?? []).map((slot) => {
            const atomIds = (slot.defaultAtoms ?? []).map((seed) => {
                const atom = createAtom(seed.atomType, {
                    parentId: sectionId,
                    slotName: slot.name,
                    props: seed.props,
                });

                atoms.push(atom);
                return atom.id;
            });

            return [slot.name, atomIds];
        }),
    );

    return {
        section: {
            id: sectionId,
            type: "section",
            parentId: null,
            slotName: null,
            variantId,
            props: {
                ...entry.defaultProps,
                ...props,
            } as SectionProps,
            slots,
        },
        atoms,
    };
}
