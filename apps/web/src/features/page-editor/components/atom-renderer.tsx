import React, { useCallback, useState } from "react";
import { useBuilderStore, useNode } from "../lib/store";
import {
    ATOM_REGISTRY,
    getAtomDefinition,
    type TextAtomProps,
    type TextBlockAtomProps,
    type ImageAtomProps,
    type VideoAtomProps,
} from "@sme-suite/editor-content";
import { cn } from "@/lib/utils";
import { isComponentNode } from "@sme-suite/editor-content";
import type { ComponentNode } from "@sme-suite/editor-content";
import { Plus } from "lucide-react";
import EditableText from "./editable-text";
import EditableTextBlock from "./editable-text-block";
import { ComponentPicker } from "./component-picker";
import { useProject } from "@/hooks/use-project";
import { useMediaUrl } from "@f/media/hooks/use-media";

/**
 * Wrapper component that fetches presigned URLs for images stored in the media library.
 * Falls back to legacy raw URLs only for older content that still stores them.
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

/**
 * Renders atomic components (buttons, badges, icons, etc.)
 * This is a leaf node - it cannot contain children.
 *
 * Prop mapping is now handled by ATOM_DEFINITIONS — the single source of truth.
 * Text components use EditableText for inline editing via contentEditable.
 */
interface AtomRendererProps {
    nodeId: string;
    slotOrientation?: 'vertical' | 'horizontal';
}

export const AtomRenderer: React.FC<AtomRendererProps> = ({ nodeId, slotOrientation = 'vertical' }) => {
    const node = useNode(nodeId);
    const selectNode = useBuilderStore((state) => state.selectNode);
    const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);

    const [isEditing, setIsEditing] = useState(false);

    const handleEditModeChange = useCallback((editing: boolean) => {
        setIsEditing(editing);
    }, []);

    if (!node || !isComponentNode(node)) {
        return (
            <div className="p-2 text-xs text-red-500 border border-red-300 rounded">
                Invalid component: {nodeId}
            </div>
        );
    }

    const isSelected = selectedNodeId === nodeId;

    const AtomComponent = ATOM_REGISTRY[node.componentType as keyof typeof ATOM_REGISTRY];
    const atomProps = mapPropsToAtom(node.componentType, node.props);

    const handleClick = (e: React.MouseEvent) => {
        if (isEditing) {
            e.stopPropagation();
            return;
        }
        e.stopPropagation();
        selectNode(nodeId);
    };

    const isTextComponent = node.componentType === 'text';
    const isTextBlockComponent = node.componentType === 'text-block';

    return (
        <>
            <div
                onClick={handleClick}
                data-node-id={nodeId}
                data-node-type="component"
                data-component-type={node.componentType}
                data-editing={isEditing || undefined}
                className={cn(
                    'rounded-sm transition-colors p-1 -m-1 relative',
                    slotOrientation === 'vertical' ? 'w-full' : 'inline-block',
                    (isTextComponent || isTextBlockComponent) ? 'cursor-text' : 'cursor-pointer',
                    isEditing && 'bg-neutral-200',
                    isSelected && 'bg-neutral-200'
                )}
            >
                {isTextComponent ? (
                    <EditableText
                        nodeId={nodeId}
                        isSelected={isSelected}
                        onEditModeChange={handleEditModeChange}
                        content={atomProps.content as string}
                        as={atomProps.as as TextAtomProps['as']}
                        size={atomProps.size as TextAtomProps['size']}
                        align={atomProps.align as TextAtomProps['align']}
                        pretty={atomProps.pretty as boolean | undefined}
                    />
                ) : isTextBlockComponent ? (
                    <EditableTextBlock
                        nodeId={nodeId}
                        isSelected={isSelected}
                        onEditModeChange={handleEditModeChange}
                        content={atomProps.content as string}
                        align={atomProps.align as TextBlockAtomProps['align']}
                    />
                ) : node.componentType === 'image' ? (
                    <ImageWithPresignedUrl {...(atomProps as unknown as ImageWithPresignedUrlProps)} />
                ) : node.componentType === 'video' ? (
                    <VideoWithPresignedUrl {...(atomProps as unknown as VideoWithPresignedUrlProps)} />
                ) : AtomComponent ? (
                    React.createElement(
                        AtomComponent as React.ComponentType<Record<string, unknown>>,
                        atomProps
                    )
                ) : (
                    <div className="p-2 text-xs text-yellow-600 border border-yellow-300 rounded">
                        Unknown component: {node.componentType}
                    </div>
                )}
                {
                    isSelected && !isEditing && slotOrientation === 'vertical' && node.parentId && node.slotName && (
                        <div className="flex justify-center mt-1 absolute -bottom-10 left-1/2 -translate-x-1/2">
                            <ComponentPicker parentId={node.parentId} slotName={node.slotName} />
                        </div>
                    )
                }
            </div>

        </>
    );
};


/**
 * Maps ComponentNode props to the appropriate atom props.
 * Delegates to ATOM_DEFINITIONS — the canonical source of truth.
 */
function mapPropsToAtom(
    componentType: ComponentNode['componentType'],
    props: ComponentNode['props']
): Record<string, unknown> {
    const definition = getAtomDefinition(componentType);
    if (definition) {
        return definition.mapProps(props) as Record<string, unknown>;
    }
    return props as Record<string, unknown>;
}
