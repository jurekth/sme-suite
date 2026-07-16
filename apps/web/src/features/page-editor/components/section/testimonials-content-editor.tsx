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
    type SectionNode,
    type TestimonialsAtomFieldDefinitions,
    type TestimonialsAtomFieldId,
    type TestimonialsAtomFields,
    type TestimonialsAtomStructuredItem,
    type TestimonialsGridContent,
} from "@sme-suite/editor-content";

import { BooleanInput } from "../prop-editor/boolean-input";
import { ButtonGroupInput } from "../prop-editor/button-group-input";
import { SelectInput } from "../prop-editor/select-input";
import {
    RepeatableImageValueEditor,
    RepeatableItemEditorShell,
    RepeatableItemList,
    RepeatableTextValueInput,
    RepeatableTextValueTextarea,
} from "../atom/atom-editors/repeatable-atom-editor";
import { AtomEditorSection } from "../atom/atom-editors/shared";
import { useBuilderStore } from "../../lib/store";
import { useLingui, Trans } from "@lingui/react/macro";

export function TestimonialsContentEditor({ section }: { section: SectionNode }) {
    const { t } = useLingui();
    const updateProps = useBuilderStore((state) => state.updateProps);
    const rawContent = (section.props as Record<string, unknown>).content as
        | TestimonialsGridContent
        | undefined;
    const testimonials = useMemo(
        () => normalizeTestimonialsAtomProps(rawContent ?? { items: [] }),
        [rawContent],
    );
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
    const columns = testimonials.columns ?? "3";

    useEffect(() => {
        setSelectedItemId(null);
    }, [section.id]);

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
        updateProps(section.id, {
            content: {
                fields: testimonials.fields,
                items: testimonials.items,
                ...patch,
            },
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
                title={t`Layout`}
                description={t`These settings are shared by every testimonial.`}
            >
                <ButtonGroupInput
                    label={t`Columns`}
                    value={columns}
                    onChange={(value) => commitTestimonialsPatch({ columns: value })}
                    options={TESTIMONIALS_COLUMN_OPTIONS}
                />
                <SelectInput
                    label={t`Grid Gap`}
                    value={testimonials.gap ?? "md"}
                    onChange={(value) => commitTestimonialsPatch({ gap: value })}
                    options={TESTIMONIALS_GAP_OPTIONS}
                />
                <SelectInput
                    label={t`Align`}
                    value={testimonials.align ?? "left"}
                    onChange={(value) => commitTestimonialsPatch({ align: value })}
                    options={TESTIMONIALS_ALIGN_OPTIONS}
                />
                <SelectInput
                    label={t`Card Style`}
                    value={testimonials.variant ?? "card"}
                    onChange={(value) => commitTestimonialsPatch({ variant: value })}
                    options={TESTIMONIALS_VARIANT_OPTIONS}
                />
            </AtomEditorSection>

            <AtomEditorSection
                title={t`Synced Fields`}
                description={t`These field settings apply to all testimonials. Item content remains editable per testimonial.`}
            >
                <BooleanInput
                    label={t`Show avatar field`}
                    value={testimonials.fields.avatar.enabled ?? false}
                    onChange={(enabled) => updateField("avatar", { enabled })}
                />
                {testimonials.fields.avatar.enabled ? (
                    <>
                        <SelectInput
                            label={t`Avatar Aspect`}
                            value={testimonials.fields.avatar.sharedProps.aspectRatio ?? "square"}
                            onChange={(aspectRatio) => updateField("avatar", { sharedProps: { aspectRatio } })}
                            options={IMAGE_ASPECT_RATIO_OPTIONS}
                        />
                        <SelectInput
                            label={t`Avatar Fit`}
                            value={testimonials.fields.avatar.sharedProps.objectFit ?? "cover"}
                            onChange={(objectFit) => updateField("avatar", { sharedProps: { objectFit } })}
                            options={IMAGE_OBJECT_FIT_OPTIONS}
                        />
                        <SelectInput
                            label={t`Avatar Corners`}
                            value={testimonials.fields.avatar.sharedProps.rounded ?? "full"}
                            onChange={(rounded) => updateField("avatar", { sharedProps: { rounded } })}
                            options={IMAGE_ROUNDED_OPTIONS}
                        />
                    </>
                ) : null}

                <SelectInput
                    label={t`Quote Size`}
                    value={(testimonials.fields.quote.sharedProps.size ?? "Base") as ParagraphSize}
                    onChange={(size) => updateField("quote", { sharedProps: { size } })}
                    options={TEXT_PARAGRAPH_SIZE_OPTIONS}
                />
                <SelectInput
                    label={t`Author Size`}
                    value={(testimonials.fields.author.sharedProps.size ?? "SM") as ParagraphSize}
                    onChange={(size) => updateField("author", { sharedProps: { size } })}
                    options={TEXT_PARAGRAPH_SIZE_OPTIONS}
                />
                <SelectInput
                    label={t`Role Size`}
                    value={(testimonials.fields.role.sharedProps.size ?? "SM") as ParagraphSize}
                    onChange={(size) => updateField("role", { sharedProps: { size } })}
                    options={TEXT_PARAGRAPH_SIZE_OPTIONS}
                />
            </AtomEditorSection>

            <AtomEditorSection
                title={t`Testimonials`}
                description={
                    selectedItem
                        ? t`Edit this testimonial's values. Structure and styling remain synced.`
                        : t`Choose a testimonial to edit its individual content.`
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
                            itemLabel={t`Testimonial`}
                            emptyTitle={t`No testimonials yet`}
                            emptyDescription={t`Add a testimonial to start editing the list.`}
                            getTitle={(item) => item.values.author?.content || t`Untitled testimonial`}
                            getDescription={(item) =>
                                item.values.role?.content ||
                                item.values.quote?.content ||
                                t`No secondary label yet`
                            }
                            onSelect={setSelectedItemId}
                            onRemove={removeItem}
                        />
                    )}

                    <Button type="button" variant="outline" className="w-full" onClick={addItem}>
                        <Trans>Add testimonial</Trans>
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
    const { t } = useLingui();
    return (
        <RepeatableItemEditorShell
            title={item.values.author?.content || t`Untitled testimonial`}
            backLabel={t`Back to testimonials`}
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
                label={t`Quote`}
                value={item.values.quote}
                onChange={(patch) => onUpdateValue("quote", patch)}
                placeholder={t`Customer quote`}
            />
            <RepeatableTextValueInput
                label={t`Author`}
                value={item.values.author}
                onChange={(patch) => onUpdateValue("author", patch)}
                placeholder={t`Customer name`}
            />
            <RepeatableTextValueInput
                label={t`Role`}
                value={item.values.role}
                onChange={(patch) => onUpdateValue("role", patch)}
                placeholder={t`Owner, Company`}
            />
        </RepeatableItemEditorShell>
    );
}

export default TestimonialsContentEditor;