import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    CARDS_ALIGN_OPTIONS,
    CARDS_COLUMN_OPTIONS,
    CARDS_GAP_OPTIONS,
    CARDS_VARIANT_OPTIONS,
    IMAGE_ASPECT_RATIO_OPTIONS,
    IMAGE_OBJECT_FIT_OPTIONS,
    IMAGE_ROUNDED_OPTIONS,
    LINK_VARIANT_OPTIONS,
    TEXT_EYEBROW_SIZE_OPTIONS,
    TEXT_HEADING_SIZE_OPTIONS,
    TEXT_PARAGRAPH_SIZE_OPTIONS,
    createCardsAtomItem,
    normalizeCardsAtomProps,
    patchRepeatableField,
    patchRepeatableItemValue,
    type CardsAtomFieldDefinitions,
    type CardsAtomFieldId,
    type CardsAtomFields,
    type CardsAtomStructuredItem,
    type EyebrowSize,
    type FeaturesCardsContent,
    type HeadingSize,
    type LinkVariant,
    type ParagraphSize,
    type RepeatableFieldPatch,
    type RepeatableValueFor,
    type SectionNode,
} from "@sme-suite/editor-content";

import { BooleanInput } from "../prop-editor/boolean-input";
import { ButtonGroupInput } from "../prop-editor/button-group-input";
import { SelectInput } from "../prop-editor/select-input";
import {
    RepeatableImageValueEditor,
    RepeatableItemEditorShell,
    RepeatableItemList,
    RepeatableLinkValueInputs,
    RepeatableTextValueInput,
    RepeatableTextValueTextarea,
} from "../atom/atom-editors/repeatable-atom-editor";
import { AtomEditorSection } from "../atom/atom-editors/shared";
import { useBuilderStore } from "../../lib/store";
import { useLingui, Trans } from "@lingui/react/macro";

export function CardsContentEditor({ section }: { section: SectionNode }) {
    const { t } = useLingui();
    const updateProps = useBuilderStore((state) => state.updateProps);
    const rawContent = (section.props as Record<string, unknown>).content as
        | FeaturesCardsContent
        | undefined;
    const cards = useMemo(
        () => normalizeCardsAtomProps(rawContent ?? { items: [] }),
        [rawContent],
    );
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
    const columns = cards.columns ?? "3";

    useEffect(() => {
        setSelectedItemId(null);
    }, [section.id]);

    useEffect(() => {
        if (selectedItemId && !cards.items.some((item) => item.id === selectedItemId)) {
            setSelectedItemId(null);
        }
    }, [cards.items, selectedItemId]);

    const commitCardsPatch = (
        patch: Partial<{
            fields: CardsAtomFields;
            items: CardsAtomStructuredItem[];
            columns: typeof cards.columns;
            gap: typeof cards.gap;
            align: typeof cards.align;
            variant: typeof cards.variant;
        }>,
    ) => {
        updateProps(section.id, {
            content: {
                fields: cards.fields,
                items: cards.items,
                ...patch,
            },
        });
    };

    const updateField = <TFieldId extends CardsAtomFieldId>(
        fieldId: TFieldId,
        patch: RepeatableFieldPatch<CardsAtomFieldDefinitions[TFieldId]>,
    ) => {
        commitCardsPatch({
            fields: patchRepeatableField(cards.fields, fieldId, patch),
        });
    };

    const updateItemValue = <TFieldId extends CardsAtomFieldId>(
        itemId: string,
        fieldId: TFieldId,
        patch: Partial<RepeatableValueFor<CardsAtomFieldDefinitions, TFieldId>>,
    ) => {
        commitCardsPatch({
            items: patchRepeatableItemValue(cards.items, itemId, fieldId, patch),
        });
    };

    const removeItem = (itemId: string) => {
        commitCardsPatch({
            items: cards.items.filter((item) => item.id !== itemId),
        });

        if (selectedItemId === itemId) {
            setSelectedItemId(null);
        }
    };

    const addItem = () => {
        const item = createCardsAtomItem();

        commitCardsPatch({
            items: [...cards.items, item],
        });

        setSelectedItemId(item.id);
    };

    const selectedItem = selectedItemId
        ? cards.items.find((item) => item.id === selectedItemId) ?? null
        : null;

    return (
        <>
            <AtomEditorSection
                title={t`Layout`}
                description={t`These settings are shared by every card in the grid.`}
            >
                <ButtonGroupInput
                    label={t`Columns`}
                    value={columns}
                    onChange={(value) => commitCardsPatch({ columns: value })}
                    options={CARDS_COLUMN_OPTIONS}
                />
                <SelectInput
                    label={t`Grid Gap`}
                    value={cards.gap ?? "md"}
                    onChange={(value) => commitCardsPatch({ gap: value })}
                    options={CARDS_GAP_OPTIONS}
                />
                <SelectInput
                    label={t`Align`}
                    value={cards.align ?? "left"}
                    onChange={(value) => commitCardsPatch({ align: value })}
                    options={CARDS_ALIGN_OPTIONS}
                />
                <SelectInput
                    label={t`Card Style`}
                    value={cards.variant ?? "elevated"}
                    onChange={(value) => commitCardsPatch({ variant: value })}
                    options={CARDS_VARIANT_OPTIONS}
                />
            </AtomEditorSection>

            <AtomEditorSection
                title={t`Synced Fields`}
                description={t`These field settings apply to all cards. Item content remains editable per card.`}
            >
                <BooleanInput
                    label={t`Show image field`}
                    value={cards.fields.image.enabled ?? false}
                    onChange={(enabled) => updateField("image", { enabled })}
                />
                {cards.fields.image.enabled ? (
                    <>
                        <SelectInput
                            label={t`Image Aspect`}
                            value={cards.fields.image.sharedProps.aspectRatio ?? "4/3"}
                            onChange={(aspectRatio) => updateField("image", { sharedProps: { aspectRatio } })}
                            options={IMAGE_ASPECT_RATIO_OPTIONS}
                        />
                        <SelectInput
                            label={t`Image Fit`}
                            value={cards.fields.image.sharedProps.objectFit ?? "cover"}
                            onChange={(objectFit) => updateField("image", { sharedProps: { objectFit } })}
                            options={IMAGE_OBJECT_FIT_OPTIONS}
                        />
                        <SelectInput
                            label={t`Image Corners`}
                            value={cards.fields.image.sharedProps.rounded ?? "lg"}
                            onChange={(rounded) => updateField("image", { sharedProps: { rounded } })}
                            options={IMAGE_ROUNDED_OPTIONS}
                        />
                    </>
                ) : null}

                <SelectInput
                    label={t`Eyebrow Size`}
                    value={(cards.fields.eyebrow.sharedProps.size ?? "Base") as EyebrowSize}
                    onChange={(size) => updateField("eyebrow", { sharedProps: { size } })}
                    options={TEXT_EYEBROW_SIZE_OPTIONS}
                />
                <SelectInput
                    label={t`Title Size`}
                    value={(cards.fields.title.sharedProps.size ?? "lg") as HeadingSize}
                    onChange={(size) => updateField("title", { sharedProps: { size } })}
                    options={TEXT_HEADING_SIZE_OPTIONS}
                />
                <SelectInput
                    label={t`Body Size`}
                    value={(cards.fields.body.sharedProps.size ?? "Base") as ParagraphSize}
                    onChange={(size) => updateField("body", { sharedProps: { size } })}
                    options={TEXT_PARAGRAPH_SIZE_OPTIONS}
                />
                <SelectInput
                    label={t`CTA Style`}
                    value={(cards.fields.cta.sharedProps.variant ?? "default") as LinkVariant}
                    onChange={(variant) => updateField("cta", { sharedProps: { variant } })}
                    options={LINK_VARIANT_OPTIONS}
                />
            </AtomEditorSection>

            <AtomEditorSection
                title={t`Cards`}
                description={
                    selectedItem
                        ? t`Edit this card's values. Structure and styling remain synced.`
                        : t`Choose a card to edit its individual content.`
                }
            >
                <div className="space-y-3">
                    {selectedItem ? (
                        <SelectedCardEditor
                            item={selectedItem}
                            imageEnabled={cards.fields.image.enabled ?? false}
                            onBack={() => setSelectedItemId(null)}
                            onRemove={() => removeItem(selectedItem.id)}
                            onUpdateValue={(fieldId, patch) => updateItemValue(selectedItem.id, fieldId, patch)}
                        />
                    ) : (
                        <RepeatableItemList
                            items={cards.items}
                            itemLabel={t`Card`}
                            emptyTitle={t`No cards yet`}
                            emptyDescription={t`Add a card to start editing the list.`}
                            getTitle={(item) => item.values.title?.content || t`Untitled card`}
                            getDescription={(item) =>
                                item.values.eyebrow?.content ||
                                item.values.cta?.label ||
                                t`No secondary label yet`
                            }
                            onSelect={setSelectedItemId}
                            onRemove={removeItem}
                        />
                    )}

                    <Button type="button" variant="outline" className="w-full" onClick={addItem}>
                        <Trans>Add card</Trans>
                    </Button>
                </div>
            </AtomEditorSection>
        </>
    );
}

function SelectedCardEditor({
    item,
    imageEnabled,
    onBack,
    onRemove,
    onUpdateValue,
}: {
    item: CardsAtomStructuredItem;
    imageEnabled: boolean;
    onBack: () => void;
    onRemove: () => void;
    onUpdateValue: <TFieldId extends CardsAtomFieldId>(
        fieldId: TFieldId,
        patch: Partial<RepeatableValueFor<CardsAtomFieldDefinitions, TFieldId>>,
    ) => void;
}) {
    const { t } = useLingui();
    return (
        <RepeatableItemEditorShell
            title={item.values.title?.content || t`Untitled card`}
            backLabel={t`Back to cards`}
            onBack={onBack}
            onRemove={onRemove}
        >
            {imageEnabled ? (
                <RepeatableImageValueEditor
                    value={item.values.image}
                    onChange={(patch) => onUpdateValue("image", patch)}
                />
            ) : null}

            <RepeatableTextValueInput
                label={t`Eyebrow`}
                value={item.values.eyebrow}
                onChange={(patch) => onUpdateValue("eyebrow", patch)}
                placeholder={t`Optional eyebrow`}
            />
            <RepeatableTextValueInput
                label={t`Title`}
                value={item.values.title}
                onChange={(patch) => onUpdateValue("title", patch)}
                placeholder={t`Card title`}
            />
            <RepeatableTextValueTextarea
                label={t`Body`}
                value={item.values.body}
                onChange={(patch) => onUpdateValue("body", patch)}
                placeholder={t`Describe the offer or feature`}
            />
            <RepeatableLinkValueInputs
                value={item.values.cta}
                onChange={(patch) => onUpdateValue("cta", patch)}
            />
        </RepeatableItemEditorShell>
    );
}

export default CardsContentEditor;