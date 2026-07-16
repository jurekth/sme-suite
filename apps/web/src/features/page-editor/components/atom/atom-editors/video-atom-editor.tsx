import { useState } from "react";

import {
    VIDEO_ASPECT_RATIO_OPTIONS,
    VIDEO_PROVIDER_OPTIONS,
    VIDEO_ROUNDED_OPTIONS,
} from "@sme-suite/editor-content";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useResolvedProjectId } from "@/hooks/use-project";
import { VideoQuickSelect, type VideoPickerResult } from "@f/media";
import { useMediaUrl } from "@f/media/hooks/use-media";
import { Play, Video } from "lucide-react";
import { Trans, useLingui } from "@lingui/react/macro";

import { AtomEditorFieldList, AtomEditorSection } from "./shared";
import type { AtomEditorProps } from "./types";

export function VideoAtomEditor({ node, updateProp, updateProps }: AtomEditorProps<"video">) {
    const { t } = useLingui();
    const projectId = useResolvedProjectId();
    const [pickerOpen, setPickerOpen] = useState(false);
    const provider = node.props.videoProvider ?? "self-hosted";
    const isEmbed = provider === "youtube" || provider === "vimeo";
    const { data: videoUrlData } = useMediaUrl({
        projectId,
        mediaId: node.props.mediaId,
    });
    const hasVideo = Boolean(node.props.mediaId || node.props.videoId || node.props.videoSrc);
    const videoUrl = videoUrlData?.url ?? node.props.mediaUrl ?? node.props.videoSrc;

    const handleSelectVideo = (video: VideoPickerResult) => {
        updateProps({
            mediaId: video.id,
            mediaUrl: undefined,
            videoId: undefined,
            videoSrc: undefined,
            videoProvider: "self-hosted",
        });
    };

    return (
        <>
            <AtomEditorSection title={t`Source`}>
                <AtomEditorFieldList
                    node={node}
                    updateProp={updateProp}
                    updateProps={updateProps}
                    fields={[
                        {
                            key: "videoProvider",
                            label: t`Provider`,
                            type: "select",
                            options: VIDEO_PROVIDER_OPTIONS,
                        },
                    ]}
                />

                {!isEmbed ? (
                    <>
                        <div className="mb-3 space-y-2">
                            <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
                                <PopoverTrigger asChild>
                                    <button
                                        type="button"
                                        className="group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50"
                                    >
                                        {hasVideo ? (
                                            <div className="flex h-full w-full items-center justify-center bg-neutral-950 text-white">
                                                {videoUrl ? <Play className="h-10 w-10" /> : <Video className="h-10 w-10" />}
                                            </div>
                                        ) : (
                                            <div className="space-y-2 text-center text-neutral-500">
                                                <Video className="mx-auto h-6 w-6" />
                                                <p className="text-xs"><Trans>No video selected</Trans></p>
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
                                        <div className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-neutral-950 shadow-sm">
                                            <Trans>Change</Trans>
                                        </div>
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent side="left" sideOffset={16} align="start" className="z-[300] w-[320px] p-4">
                                    <VideoQuickSelect
                                        projectId={projectId}
                                        open={pickerOpen}
                                        onOpenChange={setPickerOpen}
                                        onSelect={handleSelectVideo}
                                        selectedId={node.props.mediaId as never}
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>

                        {node.props.mediaId ? (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 text-xs"
                                onClick={() =>
                                    updateProps({
                                        mediaId: undefined,
                                        mediaUrl: undefined,
                                        videoSrc: undefined,
                                    })
                                }
                            >
                                <Trans>Remove video</Trans>
                            </Button>
                        ) : null}
                    </>
                ) : (
                    <AtomEditorFieldList
                        node={node}
                        updateProp={updateProp}
                        updateProps={updateProps}
                        fields={[
                            {
                                key: "videoId",
                                label: provider === "youtube" ? t`YouTube URL or ID` : t`Vimeo URL or ID`,
                                type: "text",
                                placeholder: provider === "youtube" ? "https://youtube.com/watch?v=..." : "https://vimeo.com/...",
                            },
                        ]}
                    />
                )}
            </AtomEditorSection>

            <AtomEditorSection title={t`Playback`}>
                <AtomEditorFieldList
                    node={node}
                    updateProp={updateProp}
                    updateProps={updateProps}
                    fields={[
                        {
                            key: "autoplay",
                            label: t`Autoplay`,
                            type: "boolean",
                        },
                        {
                            key: "muted",
                            label: t`Muted`,
                            type: "boolean",
                        },
                        {
                            key: "loop",
                            label: t`Loop`,
                            type: "boolean",
                        },
                        {
                            key: "showControls",
                            label: t`Show controls`,
                            type: "boolean",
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
                            options: VIDEO_ASPECT_RATIO_OPTIONS,
                        },
                        {
                            key: "rounded",
                            label: t`Corners`,
                            type: "select",
                            options: VIDEO_ROUNDED_OPTIONS,
                        },
                    ]}
                />
            </AtomEditorSection>
        </>
    );
}