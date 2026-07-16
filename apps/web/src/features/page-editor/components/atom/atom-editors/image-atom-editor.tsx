import { useState } from "react";

import {
    IMAGE_ASPECT_RATIO_OPTIONS,
    IMAGE_OBJECT_FIT_OPTIONS,
    IMAGE_ROUNDED_OPTIONS,
} from "@sme-suite/editor-content";
import { Button } from "@/components/ui/button";
import { ImagePickerPopover, type MediaImage } from "@/features/media/components/image-picker-popover";
import { useResolvedProjectId } from "@/hooks/use-project";
import { useMediaUrl } from "@f/media/hooks/use-media";
import { ImageIcon } from "lucide-react";
import { Trans, useLingui } from "@lingui/react/macro";

import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function ImageAtomEditor({ node, updateProp, updateProps }: AtomEditorProps<"image">) {
    const { t } = useLingui();
    const projectId = useResolvedProjectId();
    const [pickerOpen, setPickerOpen] = useState(false);
    const { data: imageUrlData } = useMediaUrl({
        projectId,
        mediaId: node.props.mediaId,
        options: { width: 480, resizeType: "fit" },
    });
    const imageUrl = imageUrlData?.url ?? node.props.mediaUrl;

    const handleSelectImage = (image: MediaImage) => {
        updateProps({
            mediaId: image.id,
            mediaUrl: undefined,
            alt: image.originalFilename,
        });
    };

    return (
        <>
            <AtomEditorSection
                title={t`Media`}
                description={t`Store the media id and let the renderer resolve the signed delivery URL.`}
            >
                <div className="mb-3 space-y-2">
                    <button
                        type="button"
                        className="group relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50"
                        onClick={() => setPickerOpen(true)}
                    >
                        {imageUrl ? (
                            <img
                                src={imageUrl}
                                alt={node.props.alt}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="space-y-2 text-center text-neutral-500">
                                <ImageIcon className="mx-auto h-6 w-6" />
                                <p className="text-xs"><Trans>No image selected</Trans></p>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
                        <div className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-neutral-950 shadow-sm">
                            <Trans>Change</Trans>
                        </div>
                    </button>
                    <ImagePickerPopover
                        projectId={projectId}
                        open={pickerOpen}
                        onOpenChange={setPickerOpen}
                        onSelect={handleSelectImage}
                        selectedId={node.props.mediaId as never}
                    />
                </div>

                {node.props.mediaId ? (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs"
                        onClick={() => updateProps({ mediaId: undefined, mediaUrl: undefined })}
                    >
                        <Trans>Remove image</Trans>
                    </Button>
                ) : null}
            </AtomEditorSection>

            <AtomEditorSection title={t`Content`}>
                <AtomEditorFieldList
                    node={node}
                    updateProp={updateProp}
                    updateProps={updateProps}
                    fields={[
                        {
                            key: "alt",
                            label: t`Alt text`,
                            type: "text",
                            placeholder: t`Describe the image`,
                        },
                        {
                            key: "caption",
                            label: t`Caption`,
                            type: "text",
                            placeholder: t`Optional caption`,
                        },
                        {
                            key: "width",
                            label: t`Width`,
                            type: "text",
                            placeholder: t`full, auto, or 420px`,
                        },
                    ]}
                />
            </AtomEditorSection>

            <AtomEditorSection title={t`Appearance`}>
                <AtomEditorFieldList
                    node={node}
                    updateProp={updateProp}
                    updateProps={updateProps}
                    fields={[
                        {
                            key: "aspectRatio",
                            label: t`Aspect Ratio`,
                            type: "select",
                            options: IMAGE_ASPECT_RATIO_OPTIONS,
                        },
                        {
                            key: "objectFit",
                            label: t`Fit`,
                            type: "select",
                            options: IMAGE_OBJECT_FIT_OPTIONS,
                        },
                        {
                            key: "rounded",
                            label: t`Corners`,
                            type: "select",
                            options: IMAGE_ROUNDED_OPTIONS,
                        },
                    ]}
                />
            </AtomEditorSection>
        </>
    );
}