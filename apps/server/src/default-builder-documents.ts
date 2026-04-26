type BuilderDocument = {
    rootOrder: string[];
    nodes: Record<string, unknown>;
};

export function createDefaultHomePageContent(projectName: string): { page: BuilderDocument } {
    return {
        page: {
            rootOrder: ["home-hero"],
            nodes: {
                "home-hero": {
                    id: "home-hero",
                    type: "section",
                    parentId: null,
                    slotName: null,
                    variantId: "hero-centered",
                    props: {
                        fullHeight: false,
                        sectionSpacingTop: "xl",
                        sectionSpacingBottom: "xl",
                    },
                    slots: {
                        announcement: [],
                        heading: ["home-hero-heading"],
                        body: ["home-hero-body"],
                        actions: ["home-hero-primary-action"],
                    },
                },
                "home-hero-heading": {
                    id: "home-hero-heading",
                    type: "atom",
                    atomType: "text",
                    parentId: "home-hero",
                    slotName: "heading",
                    props: {
                        content: projectName,
                        as: "heading",
                        size: "2xl",
                        align: "center",
                        pretty: true,
                    },
                },
                "home-hero-body": {
                    id: "home-hero-body",
                    type: "atom",
                    atomType: "text",
                    parentId: "home-hero",
                    slotName: "body",
                    props: {
                        content: "A clear website for your business, services, and next steps.",
                        as: "paragraph",
                        size: "LG",
                        align: "center",
                        pretty: true,
                    },
                },
                "home-hero-primary-action": {
                    id: "home-hero-primary-action",
                    type: "atom",
                    atomType: "button",
                    parentId: "home-hero",
                    slotName: "actions",
                    props: {
                        label: "Get in touch",
                        variant: "primary",
                        size: "md",
                        disabled: false,
                    },
                },
            },
        },
    };
}

export function createDefaultHeaderContent(projectName: string): BuilderDocument {
    return {
        rootOrder: ["shared-header-navbar"],
        nodes: {
            "shared-header-navbar": {
                id: "shared-header-navbar",
                type: "section",
                parentId: null,
                slotName: null,
                variantId: "navbar-centered",
                props: {},
                slots: {
                    logo: ["shared-header-logo"],
                    links: [
                        "shared-header-link-services",
                        "shared-header-link-work",
                        "shared-header-link-contact",
                    ],
                    actions: ["shared-header-action"],
                },
            },
            "shared-header-logo": {
                id: "shared-header-logo",
                type: "atom",
                atomType: "logo",
                parentId: "shared-header-navbar",
                slotName: "logo",
                props: {
                    text: projectName,
                    type: "Text",
                    size: "LG",
                    showMark: true,
                },
            },
            "shared-header-link-services": {
                id: "shared-header-link-services",
                type: "atom",
                atomType: "link",
                parentId: "shared-header-navbar",
                slotName: "links",
                props: {
                    label: "Services",
                    href: "#",
                    variant: "default",
                    size: "md",
                    openInNewTab: false,
                },
            },
            "shared-header-link-work": {
                id: "shared-header-link-work",
                type: "atom",
                atomType: "link",
                parentId: "shared-header-navbar",
                slotName: "links",
                props: {
                    label: "Work",
                    href: "#",
                    variant: "default",
                    size: "md",
                    openInNewTab: false,
                },
            },
            "shared-header-link-contact": {
                id: "shared-header-link-contact",
                type: "atom",
                atomType: "link",
                parentId: "shared-header-navbar",
                slotName: "links",
                props: {
                    label: "Contact",
                    href: "#",
                    variant: "default",
                    size: "md",
                    openInNewTab: false,
                },
            },
            "shared-header-action": {
                id: "shared-header-action",
                type: "atom",
                atomType: "button",
                parentId: "shared-header-navbar",
                slotName: "actions",
                props: {
                    label: "Contact",
                    variant: "primary",
                    size: "md",
                    disabled: false,
                },
            },
        },
    };
}

export function createDefaultFooterContent(projectName: string): BuilderDocument {
    return {
        rootOrder: ["shared-footer"],
        nodes: {
            "shared-footer": {
                id: "shared-footer",
                type: "section",
                parentId: null,
                slotName: null,
                variantId: "footer-simple",
                props: {
                    sectionSpacingTop: "medium",
                    sectionSpacingBottom: "medium",
                },
                slots: {
                    brand: ["shared-footer-logo"],
                    description: ["shared-footer-description"],
                    links: [
                        "shared-footer-link-services",
                        "shared-footer-link-work",
                        "shared-footer-link-contact",
                    ],
                    legal: ["shared-footer-legal"],
                    utilityLinks: [],
                },
            },
            "shared-footer-logo": {
                id: "shared-footer-logo",
                type: "atom",
                atomType: "logo",
                parentId: "shared-footer",
                slotName: "brand",
                props: {
                    text: projectName,
                    type: "Text",
                    size: "LG",
                    showMark: true,
                },
            },
            "shared-footer-description": {
                id: "shared-footer-description",
                type: "atom",
                atomType: "text",
                parentId: "shared-footer",
                slotName: "description",
                props: {
                    content: "A clear place for customers to understand your business and take the next step.",
                    as: "paragraph",
                    size: "Base",
                    pretty: true,
                },
            },
            "shared-footer-link-services": {
                id: "shared-footer-link-services",
                type: "atom",
                atomType: "link",
                parentId: "shared-footer",
                slotName: "links",
                props: {
                    label: "Services",
                    href: "#",
                    variant: "muted",
                    size: "md",
                    openInNewTab: false,
                },
            },
            "shared-footer-link-work": {
                id: "shared-footer-link-work",
                type: "atom",
                atomType: "link",
                parentId: "shared-footer",
                slotName: "links",
                props: {
                    label: "Work",
                    href: "#",
                    variant: "muted",
                    size: "md",
                    openInNewTab: false,
                },
            },
            "shared-footer-link-contact": {
                id: "shared-footer-link-contact",
                type: "atom",
                atomType: "link",
                parentId: "shared-footer",
                slotName: "links",
                props: {
                    label: "Contact",
                    href: "#",
                    variant: "muted",
                    size: "md",
                    openInNewTab: false,
                },
            },
            "shared-footer-legal": {
                id: "shared-footer-legal",
                type: "atom",
                atomType: "text",
                parentId: "shared-footer",
                slotName: "legal",
                props: {
                    content: "(c) 2026. All rights reserved.",
                    as: "paragraph",
                    size: "SM",
                },
            },
        },
    };
}
