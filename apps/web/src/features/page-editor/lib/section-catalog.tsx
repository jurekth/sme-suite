import { type LucideIcon, Sparkles, Navigation2, LayoutGrid, MessageSquareQuote, BarChart3, Image, Newspaper, Phone, CreditCard, LayoutTemplate, Footprints } from "lucide-react";
import type { SidebarDialogItem } from "@/components/sidebar-dialog";
import { sectionRegistry, type SectionType, type SectionVariantId } from "@sme-suite/editor-content";
import { Trans, useLingui } from "@lingui/react/macro";
import { SectionPreviewRenderer } from "../components/section/section-preview-renderer";

const SECTION_TYPE_ICON_MAP: Record<string, LucideIcon> = {
    hero: Sparkles,
    navbar: Navigation2,
    features: LayoutGrid,
    media: Image,
    testimonials: MessageSquareQuote,
    stats: BarChart3,
    logos: Image,
    cta: CreditCard,
    content: LayoutTemplate,
    footer: Footprints,
    gallery: Image,
    pricing: CreditCard,
    contact: Phone,
    blog: Newspaper,
};

function useSectionTypeLabels(): Record<string, string> {
    const { t } = useLingui();
    return {
        hero: t`Hero`,
        navbar: t`Navigation`,
        features: t`Features`,
        media: t`Media`,
        testimonials: t`Testimonials`,
        stats: t`Stats`,
        logos: t`Logos`,
        cta: t`Call to Action`,
        content: t`Content`,
        footer: t`Footer`,
        gallery: t`Gallery`,
        pricing: t`Pricing`,
        contact: t`Contact`,
        blog: t`Blog`,
    };
}

function VariantGrid({ sectionType, onSelect }: { sectionType: SectionType, onSelect: (variantId: SectionVariantId) => void }) {
    const variants = (sectionRegistry as any)[sectionType] as Record<string, { label: string }>;
    const variantEntries = Object.entries(variants);

    if (variantEntries.length === 0) {
        return <p className="text-sm text-muted-foreground"><Trans>No variants available.</Trans></p>;
    }

    return (
        <div className="grid grid-cols-2 gap-4">
            {variantEntries.map(([variant, _entry]) => {
                const variantId = `${sectionType}-${variant}` as SectionVariantId;
                return (
                    <button
                        key={variant}
                        type="button"
                        className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white text-left transition-shadow"
                        onClick={() => onSelect(variantId)}
                    >
                        <div className="pointer-events-none overflow-hidden">
                            <SectionPreviewRenderer variantId={variantId} />
                        </div>
                    </button>
                );
            })}
        </div>
    );
}

export function createSectionCatalogItems(
    registry: typeof sectionRegistry,
    onSelect: (variantId: SectionVariantId) => void,
): SidebarDialogItem[] {
    const sectionTypeLabels = useSectionTypeLabels();
    const items: SidebarDialogItem[] = [];

    for (const sectionType of Object.keys(registry) as SectionType[]) {
        const icon = SECTION_TYPE_ICON_MAP[sectionType] ?? LayoutTemplate;
        const label = sectionTypeLabels[sectionType] ?? sectionType;

        items.push({
            id: sectionType,
            label,
            icon,
            content: <VariantGrid sectionType={sectionType} onSelect={onSelect} />,
        });
    }

    return items;
}