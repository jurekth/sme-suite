import { useEffect, useMemo, useState } from "react";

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
    type CardsAtomFieldId,
    type CardsAtomFields,
    type CardsAtomItemValues,
    type CardsAtomStructuredItem,
    type CardsImageValue,
    type EyebrowSize,
    type HeadingSize,
    type LinkVariant,
    type ParagraphSize,
} from "@sme-suite/editor-content";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ImageQuickSelect, type MediaImage } from "@/features/media/components/image-quick-select";
import { useResolvedProjectId } from "@/hooks/use-project";
import { useMediaUrl } from "@f/media/hooks/use-media";
import { ChevronLeft, ImageIcon, PencilLine } from "lucide-react";

import { BooleanInput } from "../../prop-editor/boolean-input";
import { ButtonGroupInput } from "../../prop-editor/button-group-input";
import { DebouncedInput } from "../../prop-editor/debounced-input";
import { SelectInput } from "../../prop-editor/select-input";
import { AtomEditorSection, LabeledTextarea } from "./shared";
import type { AtomEditorProps } from "./types";

type CardsFieldPatch = {
    enabled?: boolean;
    sharedProps?: Record<string, unknown>;
};

export function CardsAtomEditor({ node, updateProps }: AtomEditorProps<"cards">) {
    const cards = useMemo(() => normalizeCardsAtomProps(node.props), [node.props]);
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
    const columns = cards.columns ?? "3";

    useEffect(() => {
        setSelectedItemId(null);
    }, [node.id]);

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
            mobileColumns: typeof cards.mobileColumns;
            tabletColumns: typeof cards.tabletColumns;
            desktopColumns: typeof cards.desktopColumns;
            gap: typeof cards.gap;
            align: typeof cards.align;
            variant: typeof cards.variant;
        }>,
    ) => {
        updateProps({
            fields: cards.fields,
            items: cards.items,
            ...patch,
        });
    };

    const updateField = (fieldId: CardsAtomFieldId, patch: CardsFieldPatch) => {
        const currentField = cards.fields[fieldId];
        const nextField = {
            ...currentField,
            ...patch,
            sharedProps: {
                ...currentField.sharedProps,
                ...patch?.sharedProps,
            },
        };

        commitCardsPatch({
            fields: {
                ...cards.fields,
                [fieldId]: nextField,
            } as CardsAtomFields,
        });
    };

    const updateItemValue = (
        itemId: string,
        fieldId: CardsAtomFieldId,
        patch: Partial<NonNullable<CardsAtomItemValues[CardsAtomFieldId]>>,
    ) => {
        commitCardsPatch({
            items: cards.items.map((item) => {
                if (item.id !== itemId) {
                    return item;
                }

                return {
                    ...item,
                    values: {
                        ...item.values,
                        [fieldId]: {
                            ...item.values[fieldId],
                            ...patch,
                        },
                    },
                };
            }),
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
                title="Layout"
                description="These settings are shared by every card in the grid."
            >
                <ButtonGroupInput
                    label="Columns"
                    value={columns}
                    onChange={(value) =>
                        commitCardsPatch({
                            columns: value,
                            mobileColumns: undefined,
                            tabletColumns: undefined,
                            desktopColumns: undefined,
                        })
                    }
                    options={CARDS_COLUMN_OPTIONS}
                />
                <SelectInput
                    label="Grid Gap"
                    value={cards.gap ?? "md"}
                    onChange={(value) => commitCardsPatch({ gap: value })}
                    options={CARDS_GAP_OPTIONS}
                />
                <SelectInput
                    label="Align"
                    value={cards.align ?? "left"}
                    onChange={(value) => commitCardsPatch({ align: value })}
                    options={CARDS_ALIGN_OPTIONS}
                />
                <SelectInput
                    label="Card Style"
                    value={cards.variant ?? "elevated"}
                    onChange={(value) => commitCardsPatch({ variant: value })}
                    options={CARDS_VARIANT_OPTIONS}
                />
            </AtomEditorSection>

            <AtomEditorSection
                title="Synced Fields"
                description="These field settings apply to all cards. Item content remains editable per card."
            >
                <BooleanInput
                    label="Show image field"
                    value={cards.fields.image.enabled ?? false}
                    onChange={(enabled) => updateField("image", { enabled })}
                />
                {cards.fields.image.enabled ? (
                    <>
                        <SelectInput
                            label="Image Aspect"
                            value={cards.fields.image.sharedProps.aspectRatio ?? "4/3"}
                            onChange={(aspectRatio) => updateField("image", { sharedProps: { aspectRatio } })}
                            options={IMAGE_ASPECT_RATIO_OPTIONS}
                        />
                        <SelectInput
                            label="Image Fit"
                            value={cards.fields.image.sharedProps.objectFit ?? "cover"}
                            onChange={(objectFit) => updateField("image", { sharedProps: { objectFit } })}
                            options={IMAGE_OBJECT_FIT_OPTIONS}
                        />
                        <SelectInput
                            label="Image Corners"
                            value={cards.fields.image.sharedProps.rounded ?? "lg"}
                            onChange={(rounded) => updateField("image", { sharedProps: { rounded } })}
                            options={IMAGE_ROUNDED_OPTIONS}
                        />
                    </>
                ) : null}

                <SelectInput
                    label="Eyebrow Size"
                    value={(cards.fields.eyebrow.sharedProps.size ?? "Base") as EyebrowSize}
                    onChange={(size) => updateField("eyebrow", { sharedProps: { size } })}
                    options={TEXT_EYEBROW_SIZE_OPTIONS}
                />
                <SelectInput
                    label="Title Size"
                    value={(cards.fields.title.sharedProps.size ?? "lg") as HeadingSize}
                    onChange={(size) => updateField("title", { sharedProps: { size } })}
                    options={TEXT_HEADING_SIZE_OPTIONS}
                />
                <SelectInput
                    label="Body Size"
                    value={(cards.fields.body.sharedProps.size ?? "Base") as ParagraphSize}
                    onChange={(size) => updateField("body", { sharedProps: { size } })}
                    options={TEXT_PARAGRAPH_SIZE_OPTIONS}
                />
                <SelectInput
                    label="CTA Style"
                    value={(cards.fields.cta.sharedProps.variant ?? "default") as LinkVariant}
                    onChange={(variant) => updateField("cta", { sharedProps: { variant } })}
                    options={LINK_VARIANT_OPTIONS}
                />
            </AtomEditorSection>

            <AtomEditorSection
                title="Cards"
                description={
                    selectedItem
                        ? "Edit this card's values. Structure and styling remain synced."
                        : "Choose a card to edit its individual content."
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
                        <CardItemList
                            items={cards.items}
                            onSelect={setSelectedItemId}
                            onRemove={removeItem}
                        />
                    )}

                    <Button type="button" variant="outline" className="w-full" onClick={addItem}>
                        Add card
                    </Button>
                </div>
            </AtomEditorSection>
        </>
    );
}

function CardItemList({
    items,
    onSelect,
    onRemove,
}: {
    items: CardsAtomStructuredItem[];
    onSelect: (itemId: string) => void;
    onRemove: (itemId: string) => void;
}) {
    if (items.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 px-4 py-6 text-center">
                <p className="text-sm font-medium text-neutral-950">No cards yet</p>
                <p className="mt-1 text-xs text-neutral-500">Add a card to start editing the list.</p>
            </div>
        );
    }

    return (
        <>
            {items.map((item, index) => (
                <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-3 text-left transition-colors hover:border-neutral-300 hover:bg-white"
                    onClick={() => onSelect(item.id)}
                    onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            onSelect(item.id);
                        }
                    }}
                >
                    <div className="min-w-0">
                        <p className="text-xs font-semibold text-neutral-950">Card {index + 1}</p>
                        <p className="truncate text-sm text-neutral-700">
                            {item.values.title?.content || "Untitled card"}
                        </p>
                        <p className="truncate text-[11px] text-neutral-500">
                            {item.values.eyebrow?.content || item.values.cta?.label || "No secondary label yet"}
                        </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2 text-xs text-neutral-500 hover:text-neutral-950"
                            onClick={(event) => {
                                event.stopPropagation();
                                onSelect(item.id);
                            }}
                        >
                            <PencilLine className="mr-1 h-3.5 w-3.5" />
                            Edit
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2 text-xs text-neutral-500 hover:text-destructive"
                            onClick={(event) => {
                                event.stopPropagation();
                                onRemove(item.id);
                            }}
                        >
                            Remove
                        </Button>
                    </div>
                </div>
            ))}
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
    onUpdateValue: (
        fieldId: CardsAtomFieldId,
        patch: Partial<NonNullable<CardsAtomItemValues[CardsAtomFieldId]>>,
    ) => void;
}) {
    return (
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3">
            <div className="mb-3 flex items-center justify-between gap-3">
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-xs text-neutral-500 hover:text-neutral-950"
                    onClick={onBack}
                >
                    <ChevronLeft className="mr-1 h-3.5 w-3.5" />
                    Back to cards
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-xs text-neutral-500 hover:text-destructive"
                    onClick={onRemove}
                >
                    Remove
                </Button>
            </div>

            <div className="mb-3">
                <p className="text-xs font-semibold text-neutral-950">
                    {item.values.title?.content || "Untitled card"}
                </p>
                <p className="text-[11px] text-neutral-500">Per-card values</p>
            </div>

            {imageEnabled ? (
                <CardImageValueEditor
                    value={item.values.image}
                    onChange={(patch) => onUpdateValue("image", patch)}
                />
            ) : null}

            <DebouncedInput
                label="Eyebrow"
                value={item.values.eyebrow?.content ?? ""}
                onChange={(content) => onUpdateValue("eyebrow", { content })}
                placeholder="Optional eyebrow"
            />
            <DebouncedInput
                label="Title"
                value={item.values.title?.content ?? ""}
                onChange={(content) => onUpdateValue("title", { content })}
                placeholder="Card title"
            />
            <LabeledTextarea
                label="Body"
                value={item.values.body?.content ?? ""}
                onChange={(content) => onUpdateValue("body", { content })}
                placeholder="Describe the offer or feature"
            />
            <DebouncedInput
                label="CTA Label"
                value={item.values.cta?.label ?? ""}
                onChange={(label) => onUpdateValue("cta", { label })}
                placeholder="Learn more"
            />
            <DebouncedInput
                label="CTA URL"
                value={item.values.cta?.href ?? ""}
                onChange={(href) => onUpdateValue("cta", { href })}
                placeholder="https://example.com"
            />
        </div>
    );
}

function CardImageValueEditor({
    value,
    onChange,
}: {
    value?: CardsImageValue;
    onChange: (patch: Partial<CardsImageValue>) => void;
}) {
    const projectId = useResolvedProjectId();
    const [pickerOpen, setPickerOpen] = useState(false);
    const { data: imageUrlData } = useMediaUrl({
        projectId,
        mediaId: value?.mediaId,
        options: { width: 480, resizeType: "fit" },
    });
    const imageUrl = imageUrlData?.url ?? value?.mediaUrl;

    const handleSelectImage = (image: MediaImage) => {
        onChange({
            mediaId: image.id,
            mediaUrl: undefined,
            alt: image.originalFilename,
        });
    };

    return (
        <div className="mb-3 space-y-2">
            <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        className="group relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-white"
                    >
                        {imageUrl ? (
                            <img
                                src={imageUrl}
                                alt={value?.alt ?? ""}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="space-y-2 text-center text-neutral-500">
                                <ImageIcon className="mx-auto h-6 w-6" />
                                <p className="text-xs">No image selected</p>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
                        <div className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-neutral-950 shadow-sm">
                            Change
                        </div>
                    </button>
                </PopoverTrigger>
                <PopoverContent side="left" sideOffset={16} align="start" className="z-[300] w-[360px] p-4">
                    <ImageQuickSelect
                        projectId={projectId}
                        open={pickerOpen}
                        onOpenChange={setPickerOpen}
                        onSelect={handleSelectImage}
                        selectedId={value?.mediaId as never}
                    />
                </PopoverContent>
            </Popover>

            {value?.mediaId ? (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => onChange({ mediaId: undefined, mediaUrl: undefined })}
                >
                    Remove image
                </Button>
            ) : null}
            <DebouncedInput
                label="Alt text"
                value={value?.alt ?? ""}
                onChange={(alt) => onChange({ alt })}
                placeholder="Describe the image"
            />
        </div>
    );
}
