import React, { useState } from "react";
import { useBuilderStore, useNode } from "../../lib/store";
import {
    ATOM_REGISTRY,
    CardsAtom,
    GalleryAtom,
    ImageAtom,
    TestimonialsAtom,
    getRepeatableTextValue,
    isRepeatableTextField,
    normalizeCardsAtomProps,
    normalizeGalleryAtomProps,
    normalizeTestimonialsAtomProps,
    patchRepeatableTextValue,
    type CardsAtomProps,
    type GalleryAtomProps,
    type ImageAtomProps,
    type RepeatableFields,
    type RepeatableImageField,
    type RepeatableImageValue,
    type RepeatableItem,
    type RepeatableRenderField,
    type RepeatableTextFieldId,
    type TestimonialsAtomProps,
    type TextAtomProps,
    type TextAlign,
    type VideoAtomProps,
} from "@sme-suite/editor-content";
import { cn } from "@/lib/utils";
import { isAtomNode } from "@sme-suite/editor-content";
import { useProject } from "@/hooks/use-project";
import { useMediaUrl } from "@f/media/hooks/use-media";
import { Pen } from "lucide-react";
import { InlineTextEditable } from "../inline-editing/inline-text-editable";

/**
 * Wrapper component that fetches presigned URLs for images stored in the media library.
 * Uses a raw URL only when one is explicitly provided on the atom props.
 */
interface ImageWithPresignedUrlProps extends ImageAtomProps {
    mediaId?: string;
    mediaUrl?: string;
}

const ImageWithPresignedUrl: React.FC<ImageWithPresignedUrlProps> = ({
    mediaId,
    mediaUrl,
    ...rest
}) => {
    const { projectId } = useProject();
    const { data: urlData } = useMediaUrl({
        projectId,
        mediaId,
        options: { width: 1920, resizeType: 'fit' },
    });

    const resolvedMediaUrl = urlData?.url ?? mediaUrl;

    const ImageAtom = ATOM_REGISTRY.image;
    if (!ImageAtom) return null;
    return <ImageAtom mediaId={mediaId} mediaUrl={resolvedMediaUrl} {...rest} />;
};

interface VideoWithPresignedUrlProps extends VideoAtomProps {
    mediaId?: string;
    mediaUrl?: string;
    posterMediaId?: string;
    posterUrl?: string;
}

const VideoWithPresignedUrl: React.FC<VideoWithPresignedUrlProps> = ({
    mediaId,
    mediaUrl,
    posterMediaId,
    posterUrl,
    ...rest
}) => {
    const { projectId } = useProject();
    const { data: mediaUrlData } = useMediaUrl({
        projectId,
        mediaId,
    });
    const { data: posterUrlData } = useMediaUrl({
        projectId,
        mediaId: posterMediaId,
    });

    const resolvedMediaUrl = mediaUrlData?.url ?? mediaUrl;
    const resolvedPosterUrl = posterUrlData?.url ?? posterUrl;
    const VideoAtom = ATOM_REGISTRY.video;
    if (!VideoAtom) return null;
    return (
        <VideoAtom
            mediaId={mediaId}
            mediaUrl={resolvedMediaUrl}
            posterMediaId={posterMediaId}
            posterUrl={resolvedPosterUrl}
            {...rest}
        />
    );
};

type UpdateProps = ReturnType<typeof useBuilderStore.getState>["updateProps"];

function RepeatableImageWithPresignedUrl({
    field,
    value,
}: {
    field: RepeatableImageField;
    value?: RepeatableImageValue;
}) {
    const { projectId } = useProject();
    const { data: urlData } = useMediaUrl({
        projectId,
        mediaId: value?.mediaId,
        options: { width: 960, resizeType: "fit" },
    });

    return (
        <ImageAtom
            {...field.sharedProps}
            mediaId={value?.mediaId}
            mediaUrl={urlData?.url ?? value?.mediaUrl}
            alt={value?.alt ?? ""}
            caption={value?.caption}
        />
    );
}

function createInlineRepeatableFieldRenderer<TFields extends RepeatableFields>({
    nodeId,
    fields,
    items,
    textFallbackAlign,
    selectNode,
    updateProps,
}: {
    nodeId: string;
    fields: TFields;
    items: RepeatableItem<TFields>[];
    textFallbackAlign?: TextAlign;
    selectNode: (nodeId: string | null) => void;
    updateProps: UpdateProps;
}): RepeatableRenderField<TFields> {
    return ({ item, fieldId, field, value }) => {
        if (isRepeatableTextField(field)) {
            const textFieldId = fieldId as RepeatableTextFieldId<TFields>;
            const textValue = getRepeatableTextValue(item, textFieldId);
            const textProps = {
                ...field.sharedProps,
                align: field.sharedProps.align ?? textFallbackAlign,
                content: textValue?.content ?? "",
            } as TextAtomProps;

            return (
                <InlineTextEditable
                    target={{
                        type: "repeatableText",
                        nodeId,
                        itemId: item.id,
                        fieldId: textFieldId,
                    }}
                    value={textValue?.content ?? ""}
                    textProps={textProps}
                    placeholder={field.label}
                    onTargetFocus={() => selectNode(nodeId)}
                    onCommit={(content) => {
                        updateProps(nodeId, {
                            fields,
                            items: patchRepeatableTextValue(
                                items,
                                item.id,
                                textFieldId,
                                content,
                            ),
                        } as Parameters<UpdateProps>[1]);
                    }}
                />
            );
        }

        if (field.atomType !== "image") {
            return undefined;
        }

        return (
            <RepeatableImageWithPresignedUrl
                field={field}
                value={
                    value as RepeatableImageValue | undefined
                }
            />
        );
    };
}

const CardsWithPresignedUrls: React.FC<{ nodeId: string; props: CardsAtomProps }> = ({
    nodeId,
    props,
}) => {
    const selectNode = useBuilderStore((state) => state.selectNode);
    const updateProps = useBuilderStore((state) => state.updateProps);
    const cards = normalizeCardsAtomProps(props);

    return (
        <CardsAtom
            {...props}
            fields={cards.fields}
            items={cards.items}
            renderField={createInlineRepeatableFieldRenderer({
                nodeId,
                fields: cards.fields,
                items: cards.items,
                textFallbackAlign: props.align ?? "left",
                selectNode,
                updateProps,
            })}
        />
    );
};

const TestimonialsWithPresignedUrls: React.FC<{ nodeId: string; props: TestimonialsAtomProps }> = ({
    nodeId,
    props,
}) => {
    const selectNode = useBuilderStore((state) => state.selectNode);
    const updateProps = useBuilderStore((state) => state.updateProps);
    const testimonials = normalizeTestimonialsAtomProps(props);

    return (
        <TestimonialsAtom
            {...props}
            fields={testimonials.fields}
            items={testimonials.items}
            renderField={createInlineRepeatableFieldRenderer({
                nodeId,
                fields: testimonials.fields,
                items: testimonials.items,
                textFallbackAlign: props.align ?? "left",
                selectNode,
                updateProps,
            })}
        />
    );
};

const GalleryWithPresignedUrls: React.FC<{ nodeId: string; props: GalleryAtomProps }> = ({
    nodeId,
    props,
}) => {
    const selectNode = useBuilderStore((state) => state.selectNode);
    const updateProps = useBuilderStore((state) => state.updateProps);
    const gallery = normalizeGalleryAtomProps(props);

    return (
        <GalleryAtom
            {...props}
            fields={gallery.fields}
            items={gallery.items}
            renderField={createInlineRepeatableFieldRenderer({
                nodeId,
                fields: gallery.fields,
                items: gallery.items,
                selectNode,
                updateProps,
            })}
        />
    );
};

interface AtomRendererProps {
    nodeId: string;
}

export const AtomRenderer: React.FC<AtomRendererProps> = ({ nodeId }) => {
    const node = useNode(nodeId);
    const selectNode = useBuilderStore((state) => state.selectNode);
    const updateProps = useBuilderStore((state) => state.updateProps);
    const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);

    const [isEditing] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    if (!node || !isAtomNode(node)) {
        return (
            <div className="p-2 text-xs text-red-500 border border-red-300 rounded">
                Invalid component: {nodeId}
            </div>
        );
    }

    const isSelected = selectedNodeId === nodeId;
    const isTextAtom = node.atomType === "text";
    const supportsInlineEditing = isTextAtom || node.atomType === "cards" || node.atomType === "testimonials" || node.atomType === "gallery";
    const showEditOverlay = !supportsInlineEditing && !isEditing;
    const overlayVisible = showEditOverlay && (isHovered || isSelected);

    const AtomComponent = ATOM_REGISTRY[node.atomType as keyof typeof ATOM_REGISTRY];

    const handleClick = (e: React.MouseEvent) => {
        if (isEditing) {
            e.stopPropagation();
            return;
        }
        e.stopPropagation();
        selectNode(nodeId);
    };

    return (
        <>
            <div
                onClick={handleClick}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                data-node-id={nodeId}
                data-node-type="atom"
                data-atom-type={node.atomType}
                data-editing={isEditing || undefined}
                className={cn(
                    "relative -m-1 cursor-pointer rounded-sm p-1 transition-colors",
                    isTextAtom && "hover:bg-neutral-200",
                    isEditing && 'bg-neutral-200',
                    isSelected && 'bg-neutral-200'
                )}
            >
                {showEditOverlay ? (
                    <div
                        onClick={handleClick}
                        className={cn(
                            "absolute inset-0 z-100 flex items-center justify-center rounded-sm bg-neutral-900/18 transition-opacity",
                            overlayVisible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
                        )}
                    >
                        <div className="relative flex items-center justify-center">
                            <div
                                aria-hidden="true"
                                className={cn(
                                    "pointer-events-none absolute h-40 w-40 rounded-full bg-[radial-gradient(circle,_rgba(255,255,255,0.98)_0%,_rgba(255,255,255,0.82)_28%,_rgba(255,255,255,0.46)_52%,_rgba(255,255,255,0.14)_70%,_transparent_82%)] blur-3xl transition-opacity",
                                    overlayVisible ? "opacity-100" : "opacity-0",
                                )}
                            />
                            <div
                                aria-hidden="true"
                                className={cn(
                                    "pointer-events-none absolute h-24 w-24 rounded-full bg-white/80 blur-2xl transition-opacity",
                                    overlayVisible ? "opacity-100" : "opacity-0",
                                )}
                            />
                            <button
                                type="button"
                                className="relative inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white/95 px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm backdrop-blur-sm"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    selectNode(nodeId);
                                }}
                            >
                                <Pen className="h-3.5 w-3.5" />
                                Edit
                            </button>
                        </div>
                    </div>
                ) : null}
                <div className={cn(overlayVisible && "pointer-events-none")}>
                    {node.atomType === 'image' ? (
                        <ImageWithPresignedUrl {...(node.props as ImageAtomProps)} />
                    ) : node.atomType === 'text' ? (
                        <InlineTextEditable
                            target={{ type: "atomText", nodeId }}
                            value={(node.props as TextAtomProps).content}
                            textProps={node.props as TextAtomProps}
                            onTargetFocus={() => selectNode(nodeId)}
                            onCommit={(content) => updateProps(nodeId, { content })}
                        />
                    ) : node.atomType === 'cards' ? (
                        <CardsWithPresignedUrls nodeId={nodeId} props={node.props as CardsAtomProps} />
                    ) : node.atomType === 'testimonials' ? (
                        <TestimonialsWithPresignedUrls nodeId={nodeId} props={node.props as TestimonialsAtomProps} />
                    ) : node.atomType === 'gallery' ? (
                        <GalleryWithPresignedUrls nodeId={nodeId} props={node.props as GalleryAtomProps} />
                    ) : node.atomType === 'video' ? (
                        <VideoWithPresignedUrl {...(node.props as VideoAtomProps)} />
                    ) : AtomComponent ? (
                        React.createElement(
                            AtomComponent as React.ComponentType<Record<string, unknown>>,
                            node.props as Record<string, unknown>,
                        )
                    ) : (
                        <div className="p-2 text-xs text-yellow-600 border border-yellow-300 rounded">
                            Unknown atom: {node.atomType}
                        </div>
                    )}
                </div>
            </div>

        </>
    );
};
