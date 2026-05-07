import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ImageQuickSelect, type MediaImage } from "@/features/media/components/image-quick-select";
import { useResolvedProjectId } from "@/hooks/use-project";
import { useMediaUrl } from "@f/media/hooks/use-media";
import type {
    RepeatableFields,
    RepeatableImageValue,
    RepeatableItem,
    RepeatableLinkValue,
    RepeatableTextValue,
} from "@sme-suite/editor-content";
import { ChevronLeft, ImageIcon, PencilLine } from "lucide-react";

import { BooleanInput } from "../../prop-editor/boolean-input";
import { DebouncedInput } from "../../prop-editor/debounced-input";
import { LinkTypeSwitcherInput } from "../../prop-editor/link-type-switcher-input";
import { PageSelectInput } from "../../prop-editor/page-select-input";
import { LabeledTextarea } from "./shared";

export function RepeatableItemList<TFields extends RepeatableFields>({
    items,
    itemLabel,
    emptyTitle,
    emptyDescription,
    getTitle,
    getDescription,
    onSelect,
    onRemove,
}: {
    items: RepeatableItem<TFields>[];
    itemLabel: string;
    emptyTitle: string;
    emptyDescription: string;
    getTitle: (item: RepeatableItem<TFields>) => string;
    getDescription?: (item: RepeatableItem<TFields>) => string;
    onSelect: (itemId: string) => void;
    onRemove: (itemId: string) => void;
}) {
    if (items.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 px-4 py-6 text-center">
                <p className="text-sm font-medium text-neutral-950">{emptyTitle}</p>
                <p className="mt-1 text-xs text-neutral-500">{emptyDescription}</p>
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
                        <p className="text-xs font-semibold text-neutral-950">
                            {itemLabel} {index + 1}
                        </p>
                        <p className="truncate text-sm text-neutral-700">{getTitle(item)}</p>
                        {getDescription ? (
                            <p className="truncate text-[11px] text-neutral-500">{getDescription(item)}</p>
                        ) : null}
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

export function RepeatableItemEditorShell({
    title,
    subtitle = "Per-item values",
    backLabel,
    onBack,
    onRemove,
    children,
}: {
    title: string;
    subtitle?: string;
    backLabel: string;
    onBack: () => void;
    onRemove: () => void;
    children: ReactNode;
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
                    {backLabel}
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
                <p className="text-xs font-semibold text-neutral-950">{title}</p>
                <p className="text-[11px] text-neutral-500">{subtitle}</p>
            </div>

            {children}
        </div>
    );
}

export function RepeatableTextValueInput({
    label,
    value,
    onChange,
    placeholder,
}: {
    label: string;
    value?: RepeatableTextValue;
    onChange: (patch: Partial<RepeatableTextValue>) => void;
    placeholder?: string;
}) {
    return (
        <DebouncedInput
            label={label}
            value={value?.content ?? ""}
            onChange={(content) => onChange({ content })}
            placeholder={placeholder}
        />
    );
}

export function RepeatableTextValueTextarea({
    label,
    value,
    onChange,
    placeholder,
}: {
    label: string;
    value?: RepeatableTextValue;
    onChange: (patch: Partial<RepeatableTextValue>) => void;
    placeholder?: string;
}) {
    return (
        <LabeledTextarea
            label={label}
            value={value?.content ?? ""}
            onChange={(content) => onChange({ content })}
            placeholder={placeholder}
        />
    );
}

export function RepeatableLinkValueInputs({
    value,
    onChange,
    labelLabel = "CTA Label",
    hrefLabel = "CTA URL",
}: {
    value?: RepeatableLinkValue;
    onChange: (patch: Partial<RepeatableLinkValue>) => void;
    labelLabel?: string;
    hrefLabel?: string;
}) {
    const linkType = value?.linkType === "page" ? "page" : "url";

    return (
        <>
            <DebouncedInput
                label={labelLabel}
                value={value?.label ?? ""}
                onChange={(label) => onChange({ label })}
                placeholder="Learn more"
            />
            <LinkTypeSwitcherInput
                value={linkType}
                onChange={(nextLinkType) => {
                    if (nextLinkType === "page") {
                        onChange({ linkType: "page" });
                        return;
                    }

                    onChange({
                        linkType: "url",
                        pageId: undefined,
                        pageSlug: undefined,
                    });
                }}
            />
            {linkType === "page" ? (
                <PageSelectInput
                    label="Page"
                    value={value?.pageId ?? ""}
                    onChange={(pageId, pageSlug) => {
                        onChange({
                            pageId,
                            pageSlug,
                            href: pageSlug === "" ? "/" : `/${pageSlug}`,
                        });
                    }}
                />
            ) : (
                <>
                    <DebouncedInput
                        label={hrefLabel}
                        value={value?.href ?? ""}
                        onChange={(href) => onChange({ href })}
                        placeholder="https://example.com"
                    />
                    <BooleanInput
                        label="Open in new tab"
                        value={value?.openInNewTab ?? false}
                        onChange={(openInNewTab) => onChange({ openInNewTab })}
                    />
                </>
            )}
        </>
    );
}

export function RepeatableImageValueEditor({
    value,
    onChange,
}: {
    value?: RepeatableImageValue;
    onChange: (patch: Partial<RepeatableImageValue>) => void;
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
