import { isSectionNode, type SectionNode } from "@sme-suite/editor-content";

import { useBuilderStore, useNode } from "../../lib/store";
import { TestimonialsContentEditor } from "./testimonials-content-editor";
import { CardsContentEditor } from "./cards-content-editor";
import { GalleryContentEditor } from "./gallery-content-editor";
import { ContactFormContentEditor } from "./contact-form-content-editor";

export function SectionMainContentEditor() {
    const nodeId = useBuilderStore((state) => state.page.selectedNodeId);
    const node = useNode(nodeId);

    if (!node || !isSectionNode(node)) {
        return null;
    }

    const section = node as SectionNode;
    const kind = sectionVariantToContentKind(section.variantId);

    switch (kind) {
        case "testimonials":
            return <TestimonialsContentEditor section={section} />;
        case "cards":
            return <CardsContentEditor section={section} />;
        case "gallery":
            return <GalleryContentEditor section={section} />;
        case "contact-form":
            return <ContactFormContentEditor section={section} />;
        default:
            return null;
    }
}

function sectionVariantToContentKind(
    variantId: string,
): "testimonials" | "cards" | "gallery" | "contact-form" | null {
    if (variantId === "testimonials-grid") return "testimonials";
    if (variantId === "features-cards") return "cards";
    if (variantId === "gallery-grid" || variantId === "gallery-slider") return "gallery";
    if (variantId === "contact-form") return "contact-form";
    return null;
}

export default SectionMainContentEditor;