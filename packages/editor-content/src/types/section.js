import { BlogPosts, DEFAULT_BLOG_SECTION_SOURCE, FooterSimple, FeaturesCards, GalleryGrid, GallerySlider, HeroCentered, HeroSplit, HeroTextSplit, MediaImage, NavbarCentered, ContactForm, TestimonialsGrid, resolveHeroSectionOwnedProps, resolveGalleryGridOwnedProps, resolveGallerySliderOwnedProps, resolveMediaImageOwnedProps, resolveFeaturesCardsOwnedProps, resolveTestimonialsGridOwnedProps, } from "./../sections";
import { createAtom, } from "./atom";
export function defineSectionEntry(entry) {
    return entry;
}
export const sectionRegistry = {
    hero: {
        centered: defineSectionEntry({
            component: HeroCentered,
            defaultProps: {
                fullHeight: false,
                sectionSpacingTop: "xl",
                sectionSpacingBottom: "xl",
                ...resolveHeroSectionOwnedProps("hero-centered", {}),
            },
            baseProps: ["fullHeight", "sectionSpacingTop", "sectionSpacingBottom"],
            label: "Hero",
            slots: [
                {
                    name: "content",
                    label: "Content",
                    accepts: ["text"],
                    maxItems: 4,
                },
                {
                    name: "actions",
                    label: "Actions",
                    accepts: ["button", "link"],
                    maxItems: 3,
                },
            ],
        }),
        split: defineSectionEntry({
            component: HeroSplit,
            defaultProps: {
                fullHeight: false,
                ...resolveHeroSectionOwnedProps("hero-split", {}),
            },
            baseProps: ["fullHeight"],
            label: "Hero Split",
            slots: [
                {
                    name: "content",
                    label: "Content",
                    accepts: ["text"],
                    maxItems: 4,
                },
                {
                    name: "actions",
                    label: "Actions",
                    accepts: ["button", "link"],
                    maxItems: 3,
                },
                {
                    name: "media",
                    label: "Media",
                    accepts: ["image", "video"],
                    maxItems: 1,
                },
            ],
        }),
        "text-split": defineSectionEntry({
            component: HeroTextSplit,
            defaultProps: {
                fullHeight: false,
                sectionSpacingTop: "xl",
                sectionSpacingBottom: "xl",
                ...resolveHeroSectionOwnedProps("hero-text-split", {}),
            },
            baseProps: ["fullHeight", "sectionSpacingTop", "sectionSpacingBottom"],
            label: "Hero Text Split",
            slots: [
                {
                    name: "content",
                    label: "Content",
                    accepts: ["text"],
                    maxItems: 4,
                },
                {
                    name: "actions",
                    label: "Actions",
                    accepts: ["button", "link"],
                    maxItems: 3,
                },
            ],
        }),
    },
    features: {
        cards: defineSectionEntry({
            component: FeaturesCards,
            defaultProps: {
                ...resolveFeaturesCardsOwnedProps({
                    sectionSpacingTop: "large",
                    sectionSpacingBottom: "large",
                }),
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"],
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
            ],
        }),
    },
    gallery: {
        grid: defineSectionEntry({
            component: GalleryGrid,
            defaultProps: {
                ...resolveGalleryGridOwnedProps({}),
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"],
            label: "Image Grid",
            slots: [],
        }),
        slider: defineSectionEntry({
            component: GallerySlider,
            defaultProps: {
                ...resolveGallerySliderOwnedProps({}),
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"],
            label: "Sliding Gallery",
            slots: [],
        }),
    },
    media: {
        image: defineSectionEntry({
            component: MediaImage,
            defaultProps: {
                ...resolveMediaImageOwnedProps({}),
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"],
            label: "Image",
            slots: [],
        }),
    },
    navbar: {
        centered: defineSectionEntry({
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
        grid: defineSectionEntry({
            component: TestimonialsGrid,
            defaultProps: {
                ...resolveTestimonialsGridOwnedProps({
                    sectionSpacingTop: "large",
                    sectionSpacingBottom: "large",
                }),
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"],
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
            ],
        }),
    },
    blog: {
        posts: defineSectionEntry({
            component: BlogPosts,
            defaultProps: {
                source: DEFAULT_BLOG_SECTION_SOURCE,
                sectionSpacingTop: "large",
                sectionSpacingBottom: "large",
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"],
            label: "Blog Posts",
            slots: [
                {
                    name: "content",
                    label: "Content",
                    accepts: ["text"],
                    maxItems: 3,
                    defaultAtoms: [
                        {
                            atomType: "text",
                            props: {
                                content: "Blog",
                                as: "eyebrow",
                                size: "Base",
                            },
                        },
                        {
                            atomType: "text",
                            props: {
                                content: "Latest from the blog",
                                as: "heading",
                                size: "lg",
                                pretty: true,
                            },
                        },
                    ],
                },
            ],
        }),
    },
    contact: {
        form: defineSectionEntry({
            component: ContactForm,
            defaultProps: {
                sectionSpacingTop: "large",
                sectionSpacingBottom: "large",
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"],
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
        simple: defineSectionEntry({
            component: FooterSimple,
            defaultProps: {
                sectionSpacingTop: "medium",
                sectionSpacingBottom: "medium",
            },
            baseProps: ["sectionSpacingTop", "sectionSpacingBottom"],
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
};
export function toVariantId(type, variant) {
    return `${type}-${variant}`;
}
export function fromVariantId(variantId) {
    const [type, ...rest] = variantId.split("-");
    return { type: type, variant: rest.join("-") };
}
export function getSectionVariantsForType(type) {
    const variants = sectionRegistry[type] ?? {};
    return Object.entries(variants).map(([variant, entry]) => ({
        type,
        variant,
        variantId: `${type}-${variant}`,
        label: entry.label,
    }));
}
export function getRegistryEntry(variantId) {
    const { type, variant } = fromVariantId(variantId);
    const entry = sectionRegistry[type]?.[variant];
    return (entry ?? null);
}
export function getSectionBaseProps(variantId) {
    return getRegistryEntry(variantId)?.baseProps ?? [];
}
export function getSlotDefinitions(variantId) {
    return getRegistryEntry(variantId)?.slots ?? [];
}
export function getSlotDefinition(variantId, slotName) {
    return getSlotDefinitions(variantId).find((slot) => slot.name === slotName) ?? null;
}
export function canAcceptAtomInSlot(variantId, slotName, atomType) {
    const slot = getSlotDefinition(variantId, slotName);
    if (!slot)
        return false;
    return slot.accepts.includes(atomType);
}
const SECTION_MAIN_CONTENT_EDITORS = {
    "testimonials-grid": { label: "Edit Testimonials", kind: "testimonials" },
    "features-cards": { label: "Edit Cards", kind: "cards" },
    "gallery-grid": { label: "Edit Images", kind: "gallery" },
    "gallery-slider": { label: "Edit Images", kind: "gallery" },
    "contact-form": { label: "Edit Form", kind: "contact-form" },
};
export function getSectionMainContentEditor(variantId) {
    return SECTION_MAIN_CONTENT_EDITORS[variantId] ?? null;
}
const generateId = (prefix) => `${prefix}-${crypto.randomUUID()}`;
export function createSection(variantId, props) {
    const entry = getRegistryEntry(variantId);
    if (!entry)
        return null;
    const sectionId = generateId(variantId);
    const atoms = [];
    const slots = Object.fromEntries((entry.slots ?? []).map((slot) => {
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
    }));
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
            },
            slots,
        },
        atoms,
    };
}
