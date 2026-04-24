import { cn } from "@/lib/utils";
import {
    fromVariantId,
    getSectionVariantsForType,
    isSectionNode,
} from "@sme-suite/editor-content";
import { useBuilderStore, useSelectedNode } from "../../lib/store";
import { SectionPreviewRenderer } from "./section-preview-renderer";

function formatSectionTypeLabel(type: string) {
    return type.charAt(0).toUpperCase() + type.slice(1).replace(/[-_]/g, " ");
}

export const SectionDesignEditor = () => {
    const node = useSelectedNode();
    const swapSectionVariant = useBuilderStore((state) => state.swapSectionVariant);

    if (!node || !isSectionNode(node)) {
        return null;
    }

    const { type } = fromVariantId(node.variantId);
    const variants = getSectionVariantsForType(type);

    if (variants.length <= 1) {
        return (
            <div className="space-y-1.5">
                <p className="text-sm font-semibold text-neutral-950">Design</p>
                <p className="text-xs leading-relaxed text-neutral-500">
                    No alternate layouts are available for this {formatSectionTypeLabel(type).toLowerCase()} section yet.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="space-y-1">
                <p className="text-sm font-semibold text-neutral-950">
                    Swap {formatSectionTypeLabel(type)} Layout
                </p>
                <p className="text-xs leading-relaxed text-neutral-500">
                    Content, slot items, and section props stay attached. Only the layout changes.
                </p>
            </div>

            <div className="grid gap-3">
                {variants.map((variant) => {
                    const isActive = variant.variantId === node.variantId;

                    return (
                        <button
                            key={variant.variantId}
                            type="button"
                            disabled={isActive}
                            onClick={(event) => {
                                event.stopPropagation();
                                if (!isActive) {
                                    swapSectionVariant(node.id, variant.variantId);
                                }
                            }}
                            className={cn(
                                "overflow-hidden rounded-2xl border border-neutral-200 bg-white text-left transition-colors",
                                isActive
                                    ? "cursor-default border-page-editor-accent/60 ring-1 ring-page-editor-accent/20"
                                    : "hover:border-page-editor-accent/60 hover:bg-neutral-50",
                            )}
                        >
                            <SectionPreviewRenderer
                                variantId={variant.variantId}
                                className="w-full border-b border-neutral-200 bg-neutral-50"
                            />
                            <div className="flex items-start justify-between gap-3 px-4 py-3">
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-neutral-950">
                                        {variant.label}
                                    </p>
                                    <p className="text-xs text-neutral-500">
                                        {variant.variantId}
                                    </p>
                                </div>
                                <span
                                    className={cn(
                                        "rounded-full px-2.5 py-1 text-[11px] font-medium",
                                        isActive
                                            ? "bg-page-editor-accent/10 text-page-editor-accent"
                                            : "bg-neutral-100 text-neutral-600",
                                    )}
                                >
                                    {isActive ? "Current" : "Apply"}
                                </span>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
