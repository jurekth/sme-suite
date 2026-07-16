import { Button } from "@/components/ui/button";
import {
    type SectionImageArrayItem,
    type SectionNode,
} from "@sme-suite/editor-content";
import { Plus, Trash2 } from "lucide-react";
import { Trans, useLingui } from "@lingui/react/macro";

import { useBuilderStore } from "../../lib/store";

export function GalleryContentEditor({ section }: { section: SectionNode }) {
    const { t } = useLingui();
    const addSectionContentImage = useBuilderStore((state) => state.addSectionContentImage);
    const removeSectionContentImage = useBuilderStore((state) => state.removeSectionContentImage);

    if (!section.variantId.startsWith("gallery-")) {
        return null;
    }

    const content = (section.props as Record<string, unknown>).content as
        | { images?: SectionImageArrayItem[] }
        | undefined;
    const images = content?.images ?? [];
    const maxItems = section.variantId === "gallery-grid" ? 6 : 8;

    return (
        <div className="space-y-3 rounded-xl border bg-muted/20 p-3">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-sm font-medium"><Trans>Images</Trans></h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {t`${images.length} of ${maxItems} images`}
                    </p>
                </div>
                {images.length < maxItems ? (
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 gap-1 text-xs"
                        onClick={() => addSectionContentImage(section.id, "images")}
                    >
                        <Plus className="h-3 w-3" />
                        <Trans>Add</Trans>
                    </Button>
                ) : null}
            </div>
            {images.length > 0 ? (
                <div className="space-y-1.5">
                    {images.map((image, index) => (
                        <div
                            key={image.id}
                            className="flex items-center justify-between gap-2 rounded-lg border bg-white px-2.5 py-2 text-xs"
                        >
                            <span className="truncate text-muted-foreground">
                                {image.mediaId ? t`Image ${index + 1}` : image.alt || t`Image ${index + 1}`}
                            </span>
                            <button
                                type="button"
                                className="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                                onClick={() => removeSectionContentImage(section.id, "images", image.id)}
                            >
                                <Trash2 className="h-3 w-3" />
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-lg border border-dashed py-6 text-center">
                    <p className="text-xs text-muted-foreground"><Trans>No images yet</Trans></p>
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="mt-2 h-7 gap-1 text-xs"
                        onClick={() => addSectionContentImage(section.id, "images")}
                    >
                        <Plus className="h-3 w-3" />
                        <Trans>Add image</Trans>
                    </Button>
                </div>
            )}
        </div>
    );
}

export default GalleryContentEditor;