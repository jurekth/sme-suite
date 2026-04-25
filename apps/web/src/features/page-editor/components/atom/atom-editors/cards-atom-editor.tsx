import { useEffect, useState } from "react";

import {
    CARDS_ALIGN_OPTIONS,
    CARDS_COLUMN_OPTIONS,
    CARDS_GAP_OPTIONS,
    CARDS_VARIANT_OPTIONS,
    type CardsAtomColumnCount,
} from "@sme-suite/editor-content";
import { Button } from "@/components/ui/button";
import { ChevronLeft, PencilLine } from "lucide-react";

import { ButtonGroupInput } from "../../prop-editor/button-group-input";
import { DebouncedInput } from "../../prop-editor/debounced-input";
import { AtomEditorFieldList, AtomEditorSection, LabeledTextarea } from "./shared";
import type { AtomEditorProps } from "./types";

export function CardsAtomEditor({ node, updateProp, updateProps }: AtomEditorProps<"cards">) {
    const items = node.props.items ?? [];
    const [selectedItemIndex, setSelectedItemIndex] = useState<number | null>(null);
    const legacyColumns = node.props.columns ?? "3";
    const mobileColumns = node.props.mobileColumns ?? "1";
    const desktopColumns = node.props.desktopColumns ?? legacyColumns;
    const tabletColumns =
        node.props.tabletColumns ??
        (desktopColumns === "1" ? "1" : "2");

    useEffect(() => {
        setSelectedItemIndex(null);
    }, [node.id]);

    useEffect(() => {
        if (selectedItemIndex === null) {
            return;
        }

        if (selectedItemIndex >= items.length) {
            setSelectedItemIndex(null);
        }
    }, [items.length, selectedItemIndex]);

    const updateResponsiveColumns = (
        patch: Partial<Record<"mobileColumns" | "tabletColumns" | "desktopColumns", CardsAtomColumnCount>>,
    ) => {
        updateProps({
            columns: undefined,
            mobileColumns,
            tabletColumns,
            desktopColumns,
            ...patch,
        });
    };

    const updateItem = (index: number, patch: Partial<(typeof items)[number]>) => {
        const nextItems = items.map((item, itemIndex) =>
            itemIndex === index ? { ...item, ...patch } : item,
        );
        updateProp("items", nextItems);
    };

    const removeItem = (index: number) => {
        updateProp(
            "items",
            items.filter((_, itemIndex) => itemIndex !== index),
        );

        if (selectedItemIndex === index) {
            setSelectedItemIndex(null);
        }
    };

    const addItem = () => {
        const nextIndex = items.length;

        updateProp("items", [
            ...items,
            {
                eyebrow: "New Card",
                title: "Card title",
                body: "Explain the value of this card.",
                ctaLabel: "Learn more",
                href: "#",
            },
        ]);

        setSelectedItemIndex(nextIndex);
    };

    const selectedItem =
        selectedItemIndex === null || !items[selectedItemIndex]
            ? null
            : {
                index: selectedItemIndex,
                item: items[selectedItemIndex],
            };

    return (
        <>
            <AtomEditorSection
                title="Layout"
                description="Control the card grid for mobile, tablet, and desktop independently."
            >
                <ButtonGroupInput
                    label="Mobile Columns"
                    value={mobileColumns}
                    onChange={(value) => updateResponsiveColumns({ mobileColumns: value })}
                    options={CARDS_COLUMN_OPTIONS}
                />
                <ButtonGroupInput
                    label="Tablet Columns"
                    value={tabletColumns}
                    onChange={(value) => updateResponsiveColumns({ tabletColumns: value })}
                    options={CARDS_COLUMN_OPTIONS}
                />
                <ButtonGroupInput
                    label="Desktop Columns"
                    value={desktopColumns}
                    onChange={(value) => updateResponsiveColumns({ desktopColumns: value })}
                    options={CARDS_COLUMN_OPTIONS}
                />
                <AtomEditorFieldList
                    node={node}
                    updateProp={updateProp}
                    updateProps={updateProps}
                    fields={[
                        {
                            key: "gap",
                            label: "Grid Gap",
                            type: "select",
                            options: CARDS_GAP_OPTIONS,
                        },
                        {
                            key: "align",
                            label: "Align",
                            type: "select",
                            options: CARDS_ALIGN_OPTIONS,
                        },
                        {
                            key: "variant",
                            label: "Card Style",
                            type: "select",
                            options: CARDS_VARIANT_OPTIONS,
                        },
                    ]}
                />
            </AtomEditorSection>

            <AtomEditorSection
                title="Cards"
                description={
                    selectedItem
                        ? "Edit the selected card, then go back to the list."
                        : "Choose a card to edit. Adding a card opens it directly."
                }
            >
                <div className="space-y-3">
                    {selectedItem ? (
                        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3">
                            <div className="mb-3 flex items-center justify-between gap-3">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 px-2 text-xs text-neutral-500 hover:text-neutral-950"
                                    onClick={() => setSelectedItemIndex(null)}
                                >
                                    <ChevronLeft className="mr-1 h-3.5 w-3.5" />
                                    Back to cards
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 px-2 text-xs text-neutral-500 hover:text-destructive"
                                    onClick={() => removeItem(selectedItem.index)}
                                >
                                    Remove
                                </Button>
                            </div>

                            <div className="mb-3">
                                <p className="text-xs font-semibold text-neutral-950">
                                    Card {selectedItem.index + 1}
                                </p>
                                <p className="text-[11px] text-neutral-500">
                                    {selectedItem.item.title || "Untitled card"}
                                </p>
                            </div>

                            <DebouncedInput
                                label="Eyebrow"
                                value={selectedItem.item.eyebrow ?? ""}
                                onChange={(value) => updateItem(selectedItem.index, { eyebrow: value || undefined })}
                                placeholder="Optional eyebrow"
                            />
                            <DebouncedInput
                                label="Title"
                                value={selectedItem.item.title}
                                onChange={(value) => updateItem(selectedItem.index, { title: value })}
                                placeholder="Card title"
                            />
                            <LabeledTextarea
                                label="Body"
                                value={selectedItem.item.body ?? ""}
                                onChange={(value) => updateItem(selectedItem.index, { body: value || undefined })}
                                placeholder="Describe the offer or feature"
                            />
                            <DebouncedInput
                                label="CTA Label"
                                value={selectedItem.item.ctaLabel ?? ""}
                                onChange={(value) => updateItem(selectedItem.index, { ctaLabel: value || undefined })}
                                placeholder="Learn more"
                            />
                            <DebouncedInput
                                label="CTA URL"
                                value={selectedItem.item.href ?? ""}
                                onChange={(value) => updateItem(selectedItem.index, { href: value || undefined })}
                                placeholder="https://example.com"
                            />
                        </div>
                    ) : (
                        <>
                            {items.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 px-4 py-6 text-center">
                                    <p className="text-sm font-medium text-neutral-950">No cards yet</p>
                                    <p className="mt-1 text-xs text-neutral-500">
                                        Add a card to start editing the list.
                                    </p>
                                </div>
                            ) : (
                                items.map((item, index) => (
                                    <div
                                        key={`${item.title}-${index}`}
                                        role="button"
                                        tabIndex={0}
                                        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-3 text-left transition-colors hover:border-neutral-300 hover:bg-white"
                                        onClick={() => setSelectedItemIndex(index)}
                                        onKeyDown={(event) => {
                                            if (event.key === "Enter" || event.key === " ") {
                                                event.preventDefault();
                                                setSelectedItemIndex(index);
                                            }
                                        }}
                                    >
                                        <div className="min-w-0">
                                            <p className="text-xs font-semibold text-neutral-950">Card {index + 1}</p>
                                            <p className="truncate text-sm text-neutral-700">
                                                {item.title || "Untitled card"}
                                            </p>
                                            <p className="truncate text-[11px] text-neutral-500">
                                                {item.eyebrow || item.ctaLabel || "No secondary label yet"}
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
                                                    setSelectedItemIndex(index);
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
                                                    removeItem(index);
                                                }}
                                            >
                                                Remove
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </>
                    )}

                    <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={addItem}
                    >
                        Add card
                    </Button>
                </div>
            </AtomEditorSection>
        </>
    );
}
