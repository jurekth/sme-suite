import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    IMAGE_ASPECT_RATIO_OPTIONS,
    IMAGE_OBJECT_FIT_OPTIONS,
    IMAGE_ROUNDED_OPTIONS,
    TESTIMONIALS_ALIGN_OPTIONS,
    TESTIMONIALS_COLUMN_OPTIONS,
    TESTIMONIALS_GAP_OPTIONS,
    TESTIMONIALS_VARIANT_OPTIONS,
    TEXT_PARAGRAPH_SIZE_OPTIONS,
    createTestimonialsAtomItem,
    normalizeTestimonialsAtomProps,
    patchRepeatableField,
    patchRepeatableItemValue,
    type ParagraphSize,
    type RepeatableFieldPatch,
    type RepeatableValueFor,
    type TestimonialsAtomFieldDefinitions,
    type TestimonialsAtomFieldId,
    type TestimonialsAtomFields,
    type TestimonialsAtomStructuredItem,
} from "@sme-suite/editor-content";

import { BooleanInput } from "../../prop-editor/boolean-input";
import { ButtonGroupInput } from "../../prop-editor/button-group-input";
import { SelectInput } from "../../prop-editor/select-input";
import {
    RepeatableImageValueEditor,
    RepeatableItemEditorShell,
    RepeatableItemList,
    RepeatableTextValueInput,
    RepeatableTextValueTextarea,
} from "./repeatable-atom-editor";
import { AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function TestimonialsAtomEditor({ node, updateProps }: AtomEditorProps<"testimonials">) {
    const testimonials = useMemo(() => normalizeTestimonialsAtomProps(node.props), [node.props]);
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
    const columns = testimonials.columns ?? "3";

    useEffect(() => {
        setSelectedItemId(null);
    }, [node.id]);

    useEffect(() => {
        if (selectedItemId && !testimonials.items.some((item) => item.id === selectedItemId)) {
            setSelectedItemId(null);
        }
    }, [testimonials.items, selectedItemId]);

    const commitTestimonialsPatch = (
        patch: Partial<{
            fields: TestimonialsAtomFields;
            items: TestimonialsAtomStructuredItem[];
            columns: typeof testimonials.columns;
            gap: typeof testimonials.gap;
            align: typeof testimonials.align;
            variant: typeof testimonials.variant;
        }>,
    ) => {
        updateProps({
            fields: testimonials.fields,
            items: testimonials.items,
            ...patch,
        });
    };

    const updateField = <TFieldId extends TestimonialsAtomFieldId>(
        fieldId: TFieldId,
        patch: RepeatableFieldPatch<TestimonialsAtomFieldDefinitions[TFieldId]>,
    ) => {
        commitTestimonialsPatch({
            fields: patchRepeatableField(testimonials.fields, fieldId, patch),
        });
    };

    const updateItemValue = <TFieldId extends TestimonialsAtomFieldId>(
        itemId: string,
        fieldId: TFieldId,
        patch: Partial<RepeatableValueFor<TestimonialsAtomFieldDefinitions, TFieldId>>,
    ) => {
        commitTestimonialsPatch({
            items: patchRepeatableItemValue(testimonials.items, itemId, fieldId, patch),
        });
    };

    const removeItem = (itemId: string) => {
        commitTestimonialsPatch({
            items: testimonials.items.filter((item) => item.id !== itemId),
        });

        if (selectedItemId === itemId) {
            setSelectedItemId(null);
        }
    };

    const addItem = () => {
        const item = createTestimonialsAtomItem();

        commitTestimonialsPatch({
            items: [...testimonials.items, item],
        });

        setSelectedItemId(item.id);
    };

    const selectedItem = selectedItemId
        ? testimonials.items.find((item) => item.id === selectedItemId) ?? null
        : null;

    return (
        <>
            <AtomEditorSection
                title="Layout"
                description="These settings are shared by every testimonial."
            >
                <ButtonGroupInput
                    label="Columns"
                    value={columns}
                    onChange={(value) => commitTestimonialsPatch({ columns: value })}
                    options={TESTIMONIALS_COLUMN_OPTIONS}
                />
                <SelectInput
                    label="Grid Gap"
                    value={testimonials.gap ?? "md"}
                    onChange={(value) => commitTestimonialsPatch({ gap: value })}
                    options={TESTIMONIALS_GAP_OPTIONS}
                />
                <SelectInput
                    label="Align"
                    value={testimonials.align ?? "left"}
                    onChange={(value) => commitTestimonialsPatch({ align: value })}
                    options={TESTIMONIALS_ALIGN_OPTIONS}
                />
                <SelectInput
                    label="Card Style"
                    value={testimonials.variant ?? "card"}
                    onChange={(value) => commitTestimonialsPatch({ variant: value })}
                    options={TESTIMONIALS_VARIANT_OPTIONS}
                />
            </AtomEditorSection>

            <AtomEditorSection
                title="Synced Fields"
                description="These field settings apply to all testimonials. Item content remains editable per testimonial."
            >
                <BooleanInput
                    label="Show avatar field"
                    value={testimonials.fields.avatar.enabled ?? false}
                    onChange={(enabled) => updateField("avatar", { enabled })}
                />
                {testimonials.fields.avatar.enabled ? (
                    <>
                        <SelectInput
                            label="Avatar Aspect"
                            value={testimonials.fields.avatar.sharedProps.aspectRatio ?? "square"}
                            onChange={(aspectRatio) => updateField("avatar", { sharedProps: { aspectRatio } })}
                            options={IMAGE_ASPECT_RATIO_OPTIONS}
                        />
                        <SelectInput
                            label="Avatar Fit"
                            value={testimonials.fields.avatar.sharedProps.objectFit ?? "cover"}
                            onChange={(objectFit) => updateField("avatar", { sharedProps: { objectFit } })}
                            options={IMAGE_OBJECT_FIT_OPTIONS}
                        />
                        <SelectInput
                            label="Avatar Corners"
                            value={testimonials.fields.avatar.sharedProps.rounded ?? "full"}
                            onChange={(rounded) => updateField("avatar", { sharedProps: { rounded } })}
                            options={IMAGE_ROUNDED_OPTIONS}
                        />
                    </>
                ) : null}

                <SelectInput
                    label="Quote Size"
                    value={(testimonials.fields.quote.sharedProps.size ?? "Base") as ParagraphSize}
                    onChange={(size) => updateField("quote", { sharedProps: { size } })}
                    options={TEXT_PARAGRAPH_SIZE_OPTIONS}
                />
                <SelectInput
                    label="Author Size"
                    value={(testimonials.fields.author.sharedProps.size ?? "SM") as ParagraphSize}
                    onChange={(size) => updateField("author", { sharedProps: { size } })}
                    options={TEXT_PARAGRAPH_SIZE_OPTIONS}
                />
                <SelectInput
                    label="Role Size"
                    value={(testimonials.fields.role.sharedProps.size ?? "SM") as ParagraphSize}
                    onChange={(size) => updateField("role", { sharedProps: { size } })}
                    options={TEXT_PARAGRAPH_SIZE_OPTIONS}
                />
            </AtomEditorSection>

            <AtomEditorSection
                title="Testimonials"
                description={
                    selectedItem
                        ? "Edit this testimonial's values. Structure and styling remain synced."
                        : "Choose a testimonial to edit its individual content."
                }
            >
                <div className="space-y-3">
                    {selectedItem ? (
                        <SelectedTestimonialEditor
                            item={selectedItem}
                            avatarEnabled={testimonials.fields.avatar.enabled ?? false}
                            onBack={() => setSelectedItemId(null)}
                            onRemove={() => removeItem(selectedItem.id)}
                            onUpdateValue={(fieldId, patch) => updateItemValue(selectedItem.id, fieldId, patch)}
                        />
                    ) : (
                        <RepeatableItemList
                            items={testimonials.items}
                            itemLabel="Testimonial"
                            emptyTitle="No testimonials yet"
                            emptyDescription="Add a testimonial to start editing the list."
                            getTitle={(item) => item.values.author?.content || "Untitled testimonial"}
                            getDescription={(item) =>
                                item.values.role?.content ||
                                item.values.quote?.content ||
                                "No secondary label yet"
                            }
                            onSelect={setSelectedItemId}
                            onRemove={removeItem}
                        />
                    )}

                    <Button type="button" variant="outline" className="w-full" onClick={addItem}>
                        Add testimonial
                    </Button>
                </div>
            </AtomEditorSection>
        </>
    );
}

function SelectedTestimonialEditor({
    item,
    avatarEnabled,
    onBack,
    onRemove,
    onUpdateValue,
}: {
    item: TestimonialsAtomStructuredItem;
    avatarEnabled: boolean;
    onBack: () => void;
    onRemove: () => void;
    onUpdateValue: <TFieldId extends TestimonialsAtomFieldId>(
        fieldId: TFieldId,
        patch: Partial<RepeatableValueFor<TestimonialsAtomFieldDefinitions, TFieldId>>,
    ) => void;
}) {
    return (
        <RepeatableItemEditorShell
            title={item.values.author?.content || "Untitled testimonial"}
            backLabel="Back to testimonials"
            onBack={onBack}
            onRemove={onRemove}
        >
            {avatarEnabled ? (
                <RepeatableImageValueEditor
                    value={item.values.avatar}
                    onChange={(patch) => onUpdateValue("avatar", patch)}
                />
            ) : null}

            <RepeatableTextValueTextarea
                label="Quote"
                value={item.values.quote}
                onChange={(patch) => onUpdateValue("quote", patch)}
                placeholder="Customer quote"
            />
            <RepeatableTextValueInput
                label="Author"
                value={item.values.author}
                onChange={(patch) => onUpdateValue("author", patch)}
                placeholder="Customer name"
            />
            <RepeatableTextValueInput
                label="Role"
                value={item.values.role}
                onChange={(patch) => onUpdateValue("role", patch)}
                placeholder="Owner, Company"
            />
        </RepeatableItemEditorShell>
    );
}
