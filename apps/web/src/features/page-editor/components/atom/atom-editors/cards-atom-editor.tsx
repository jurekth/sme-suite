import {
    CARDS_ALIGN_OPTIONS,
    CARDS_COLUMN_OPTIONS,
    CARDS_GAP_OPTIONS,
    CARDS_VARIANT_OPTIONS,
    type CardsAtomColumnCount,
} from "@sme-suite/editor-content";
import { Button } from "@/components/ui/button";

import { ButtonGroupInput } from "../../prop-editor/button-group-input";
import { DebouncedInput } from "../../prop-editor/debounced-input";
import { AtomEditorFieldList, AtomEditorSection, LabeledTextarea } from "./shared";
import type { AtomEditorProps } from "./types";

export function CardsAtomEditor({ node, updateProp, updateProps }: AtomEditorProps<"cards">) {
    const items = node.props.items ?? [];
    const legacyColumns = node.props.columns ?? "3";
    const mobileColumns = node.props.mobileColumns ?? "1";
    const desktopColumns = node.props.desktopColumns ?? legacyColumns;
    const tabletColumns =
        node.props.tabletColumns ??
        (desktopColumns === "1" ? "1" : "2");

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
    };

    const addItem = () => {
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
                description="Edit each card's eyebrow, title, body, and CTA in place."
            >
                <div className="space-y-3">
                    {items.map((item, index) => (
                        <div key={`${item.title}-${index}`} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3">
                            <div className="mb-3 flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-semibold text-neutral-950">Card {index + 1}</p>
                                    <p className="text-[11px] text-neutral-500">
                                        {item.title || "Untitled card"}
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 px-2 text-xs text-neutral-500 hover:text-destructive"
                                    onClick={() => removeItem(index)}
                                >
                                    Remove
                                </Button>
                            </div>

                            <DebouncedInput
                                label="Eyebrow"
                                value={item.eyebrow ?? ""}
                                onChange={(value) => updateItem(index, { eyebrow: value || undefined })}
                                placeholder="Optional eyebrow"
                            />
                            <DebouncedInput
                                label="Title"
                                value={item.title}
                                onChange={(value) => updateItem(index, { title: value })}
                                placeholder="Card title"
                            />
                            <LabeledTextarea
                                label="Body"
                                value={item.body ?? ""}
                                onChange={(value) => updateItem(index, { body: value || undefined })}
                                placeholder="Describe the offer or feature"
                            />
                            <DebouncedInput
                                label="CTA Label"
                                value={item.ctaLabel ?? ""}
                                onChange={(value) => updateItem(index, { ctaLabel: value || undefined })}
                                placeholder="Learn more"
                            />
                            <DebouncedInput
                                label="CTA URL"
                                value={item.href ?? ""}
                                onChange={(value) => updateItem(index, { href: value || undefined })}
                                placeholder="https://example.com"
                            />
                        </div>
                    ))}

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
