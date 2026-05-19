import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    GALLERY_COLUMN_OPTIONS,
    GALLERY_GAP_OPTIONS,
    GALLERY_VARIANT_OPTIONS,
    IMAGE_ASPECT_RATIO_OPTIONS,
    IMAGE_OBJECT_FIT_OPTIONS,
    IMAGE_ROUNDED_OPTIONS,
    TEXT_PARAGRAPH_SIZE_OPTIONS,
    createGalleryAtomItem,
    normalizeGalleryAtomProps,
    patchRepeatableField,
    patchRepeatableItemValue,
    type GalleryAtomFieldDefinitions,
    type GalleryAtomFieldId,
    type GalleryAtomFields,
    type GalleryAtomStructuredItem,
    type ParagraphSize,
    type RepeatableFieldPatch,
    type RepeatableValueFor,
} from "@sme-suite/editor-content";

import { BooleanInput } from "../../prop-editor/boolean-input";
import { ButtonGroupInput } from "../../prop-editor/button-group-input";
import { SelectInput } from "../../prop-editor/select-input";
import { AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";
import {
    RepeatableImageValueEditor,
    RepeatableItemEditorShell,
    RepeatableItemList,
    RepeatableTextValueTextarea,
} from "./repeatable-atom-editor";

export function GalleryAtomEditor({ node, updateProps }: AtomEditorProps<"gallery">) {
    const gallery = useMemo(() => normalizeGalleryAtomProps(node.props), [node.props]);
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
    const columns = gallery.columns ?? "3";

    useEffect(() => {
        setSelectedItemId(null);
    }, [node.id]);

    useEffect(() => {
        if (selectedItemId && !gallery.items.some((item) => item.id === selectedItemId)) {
            setSelectedItemId(null);
        }
    }, [gallery.items, selectedItemId]);

    const commitGalleryPatch = (
        patch: Partial<{
            fields: GalleryAtomFields;
            items: GalleryAtomStructuredItem[];
            columns: typeof gallery.columns;
            gap: typeof gallery.gap;
            variant: typeof gallery.variant;
        }>,
    ) => {
        updateProps({
            fields: gallery.fields,
            items: gallery.items,
            ...patch,
        });
    };

    const updateField = <TFieldId extends GalleryAtomFieldId>(
        fieldId: TFieldId,
        patch: RepeatableFieldPatch<GalleryAtomFieldDefinitions[TFieldId]>,
    ) => {
        commitGalleryPatch({
            fields: patchRepeatableField(gallery.fields, fieldId, patch),
        });
    };

    const updateItemValue = <TFieldId extends GalleryAtomFieldId>(
        itemId: string,
        fieldId: TFieldId,
        patch: Partial<RepeatableValueFor<GalleryAtomFieldDefinitions, TFieldId>>,
    ) => {
        commitGalleryPatch({
            items: patchRepeatableItemValue(gallery.items, itemId, fieldId, patch),
        });
    };

    const removeItem = (itemId: string) => {
        commitGalleryPatch({
            items: gallery.items.filter((item) => item.id !== itemId),
        });

        if (selectedItemId === itemId) {
            setSelectedItemId(null);
        }
    };

    const addItem = () => {
        const item = createGalleryAtomItem();

        commitGalleryPatch({
            items: [...gallery.items, item],
        });

        setSelectedItemId(item.id);
    };

    const selectedItem = selectedItemId
        ? gallery.items.find((item) => item.id === selectedItemId) ?? null
        : null;

    return (
        <>
            <AtomEditorSection
                title="Layout"
                description="These settings apply to the whole gallery."
            >
                <ButtonGroupInput
                    label="Columns"
                    value={columns}
                    onChange={(value) => commitGalleryPatch({ columns: value })}
                    options={GALLERY_COLUMN_OPTIONS}
                />
                <SelectInput
                    label="Grid Gap"
                    value={gallery.gap ?? "md"}
                    onChange={(value) => commitGalleryPatch({ gap: value })}
                    options={GALLERY_GAP_OPTIONS}
                />
                <SelectInput
                    label="Gallery Style"
                    value={gallery.variant ?? "clean"}
                    onChange={(value) => commitGalleryPatch({ variant: value })}
                    options={GALLERY_VARIANT_OPTIONS}
                />
            </AtomEditorSection>

            <AtomEditorSection
                title="Synced Fields"
                description="These field settings apply to every gallery item."
            >
                <SelectInput
                    label="Image Aspect"
                    value={gallery.fields.image.sharedProps.aspectRatio ?? "4/3"}
                    onChange={(aspectRatio) => updateField("image", { sharedProps: { aspectRatio } })}
                    options={IMAGE_ASPECT_RATIO_OPTIONS}
                />
                <SelectInput
                    label="Image Fit"
                    value={gallery.fields.image.sharedProps.objectFit ?? "cover"}
                    onChange={(objectFit) => updateField("image", { sharedProps: { objectFit } })}
                    options={IMAGE_OBJECT_FIT_OPTIONS}
                />
                <SelectInput
                    label="Image Corners"
                    value={gallery.fields.image.sharedProps.rounded ?? "md"}
                    onChange={(rounded) => updateField("image", { sharedProps: { rounded } })}
                    options={IMAGE_ROUNDED_OPTIONS}
                />
                <BooleanInput
                    label="Show captions"
                    value={gallery.fields.caption.enabled ?? true}
                    onChange={(enabled) => updateField("caption", { enabled })}
                />
                {gallery.fields.caption.enabled ? (
                    <SelectInput
                        label="Caption Size"
                        value={(gallery.fields.caption.sharedProps.size ?? "SM") as ParagraphSize}
                        onChange={(size) => updateField("caption", { sharedProps: { size } })}
                        options={TEXT_PARAGRAPH_SIZE_OPTIONS}
                    />
                ) : null}
            </AtomEditorSection>

            <AtomEditorSection
                title="Images"
                description={
                    selectedItem
                        ? "Edit this image and caption."
                        : "Choose an image to edit its individual content."
                }
            >
                <div className="space-y-3">
                    {selectedItem ? (
                        <SelectedGalleryItemEditor
                            item={selectedItem}
                            captionsEnabled={gallery.fields.caption.enabled ?? true}
                            onBack={() => setSelectedItemId(null)}
                            onRemove={() => removeItem(selectedItem.id)}
                            onUpdateValue={(fieldId, patch) => updateItemValue(selectedItem.id, fieldId, patch)}
                        />
                    ) : (
                        <RepeatableItemList
                            items={gallery.items}
                            itemLabel="Image"
                            emptyTitle="No images yet"
                            emptyDescription="Add an image to start building the gallery."
                            getTitle={(item) => item.values.caption?.content || item.values.image?.alt || "Untitled image"}
                            getDescription={(item) => item.values.image?.alt || "No alt text yet"}
                            onSelect={setSelectedItemId}
                            onRemove={removeItem}
                        />
                    )}

                    <Button type="button" variant="outline" className="w-full" onClick={addItem}>
                        Add image
                    </Button>
                </div>
            </AtomEditorSection>
        </>
    );
}

function SelectedGalleryItemEditor({
    item,
    captionsEnabled,
    onBack,
    onRemove,
    onUpdateValue,
}: {
    item: GalleryAtomStructuredItem;
    captionsEnabled: boolean;
    onBack: () => void;
    onRemove: () => void;
    onUpdateValue: <TFieldId extends GalleryAtomFieldId>(
        fieldId: TFieldId,
        patch: Partial<RepeatableValueFor<GalleryAtomFieldDefinitions, TFieldId>>,
    ) => void;
}) {
    return (
        <RepeatableItemEditorShell
            title={item.values.caption?.content || item.values.image?.alt || "Untitled image"}
            backLabel="Back to images"
            onBack={onBack}
            onRemove={onRemove}
        >
            <RepeatableImageValueEditor
                value={item.values.image}
                onChange={(patch) => onUpdateValue("image", patch)}
            />
            {captionsEnabled ? (
                <RepeatableTextValueTextarea
                    label="Caption"
                    value={item.values.caption}
                    onChange={(patch) => onUpdateValue("caption", patch)}
                    placeholder="Describe this image"
                />
            ) : null}
        </RepeatableItemEditorShell>
    );
}
