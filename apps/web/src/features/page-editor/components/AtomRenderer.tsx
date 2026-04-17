import React, { useCallback, useState } from "react";
import { useBuilderStore, useNode } from "../lib/store";
import {
    ATOM_REGISTRY,
    mapBadgeProps as mapSharedBadgeProps,
    mapButtonProps as mapSharedButtonProps,
    mapLinkProps as mapSharedLinkProps,
    resolveLocale,
    type LocalizedPropValue,
    type TextAtomProps,
    type BadgeAtomProps,
    type ButtonAtomProps,
    type DividerAtomProps,
    type IconAtomProps,
    type ImageAtomProps,
    type VideoAtomProps,
    type LinkAtomProps,
    type BlogPostCardAtomProps,
    type BlogPostMetaAtomProps,
} from "@sme-suite/editor-content";
import { cn } from "@/lib/utils";
import { isComponentNode, type ComponentNode } from "../lib/types";
import EditableText from "./EditableText";
import { useQuery } from "@tanstack/react-query";
import { orpc } from "@/utils/orpc";
import { useContentLocale } from "../lib/content-locale-context";



/**
 * Wrapper component that fetches presigned URLs for images stored in the media library.
 * Falls back to the static src prop if no mediaId is provided.
 */
interface ImageWithPresignedUrlProps extends ImageAtomProps {
    mediaId?: string;
}

const ImageWithPresignedUrl: React.FC<ImageWithPresignedUrlProps> = ({
    mediaId,
    src,
    ...rest
}) => {
    const { data: urlData } = useQuery({
        ...orpc.media.requestMediaUrl.queryOptions({
            input: {
                id: mediaId as any,
                options: { width: 1920, resizeType: 'fit' }
            },
        }),
        enabled: !!mediaId,
        staleTime: 1000 * 60 * 60,
    });

    const imageSrc = urlData?.url ?? src;

    const ImageAtom = ATOM_REGISTRY.image;
    return <ImageAtom src={imageSrc} {...rest} />;
};

interface VideoWithPresignedUrlProps extends VideoAtomProps {
    mediaId?: string;
}

const VideoWithPresignedUrl: React.FC<VideoWithPresignedUrlProps> = ({
    mediaId,
    videoSrc,
    ...rest
}) => {
    const { data: urlData } = useQuery({
        ...orpc.media.requestMediaUrl.queryOptions({
            input: { id: mediaId as any },
        }),
        enabled: !!mediaId,
        staleTime: 1000 * 60 * 60,
    });

    const resolvedSrc = urlData?.url ?? videoSrc;
    const VideoAtom = ATOM_REGISTRY.video;
    return <VideoAtom videoSrc={resolvedSrc} {...rest} />;
};

/**
 * Renders atomic components (buttons, badges, icons, etc.)
 * This is a leaf node - it cannot contain children.
 * 
 * Text components use EditableText for inline editing via contentEditable.
 */
interface AtomRendererProps {
    nodeId: string;
    /** Slot orientation - determines if hover spans full width or content width */
    slotOrientation?: 'vertical' | 'horizontal';
}
export const AtomRenderer: React.FC<AtomRendererProps> = ({ nodeId, slotOrientation = 'vertical' }) => {
    const node = useNode(nodeId);
    const { currentLocale, defaultLocale } = useContentLocale();
    const selectNode = useBuilderStore((state) => state.selectNode);
    const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);

    // Track if this component is being edited (for text components)
    const [isEditing, setIsEditing] = useState(false);

    // Memoized edit mode change handler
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

    // Get the atom component from the registry
    const AtomComponent = ATOM_REGISTRY[node.componentType as keyof typeof ATOM_REGISTRY];

    // Map the node props to atom-specific props
    const atomProps = mapPropsToAtom(node.componentType, node.props, currentLocale, defaultLocale);

    const handleClick = (e: React.MouseEvent) => {
        // Don't change selection while editing
        if (isEditing) {
            e.stopPropagation();
            return;
        }
        e.stopPropagation();
        selectNode(nodeId);
    };

    // For text components, use EditableText wrapper
    const isTextComponent = node.componentType === 'text';

    return (
        <div
            onClick={handleClick}
            data-node-id={nodeId}
            data-node-type="component"
            data-component-type={node.componentType}
            data-editing={isEditing || undefined}
            className={cn(
                'rounded-sm transition-colors p-1 -m-1',
                slotOrientation === 'vertical' ? 'w-full' : 'inline-block',
                // Cursor: text for text components (double-click to edit), pointer for others
                isTextComponent ? 'cursor-text' : 'cursor-pointer',
                // Don't show hover/selection bg when editing
                !isEditing && isSelected && 'hover:bg-current/10',
                !isEditing && !isSelected && 'hover:bg-current/10'
            )}
        >
            {/* Render text components with inline editing support */}
            {isTextComponent ? (
                <EditableText
                    nodeId={nodeId}
                    isSelected={isSelected}
                    onEditModeChange={handleEditModeChange}
                    rawContent={node.props.content as LocalizedPropValue | undefined}
                    content={atomProps.content as string}
                    as={atomProps.as as TextAtomProps['as']}
                    size={atomProps.size as TextAtomProps['size']}
                    align={atomProps.align as TextAtomProps['align']}
                    pretty={atomProps.pretty as boolean | undefined}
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
        </div>
    );
};


/**
 * Maps ComponentNode props to the appropriate atom props.
 * This handles the translation from our normalized store format to component props.
 */
function mapPropsToAtom(
    componentType: ComponentNode['componentType'],
    props: ComponentNode['props'],
    locale: string,
    fallbackLocale: string
): Record<string, unknown> {
    const getLocalizedText = (value: LocalizedPropValue | undefined, fallback: string) => {
        const resolved = resolveLocale(value, locale, fallbackLocale);
        return resolved || fallback;
    };

    switch (componentType) {
        case 'button': {
            return mapSharedButtonProps({
                ...props,
                label: getLocalizedText(props.label, 'Button'),
            }) as unknown as Record<string, unknown>;
        }

        case 'badge': {
            return mapSharedBadgeProps({
                ...props,
                label: getLocalizedText(props.label, 'Badge'),
            }) as unknown as Record<string, unknown>;
        }

        case 'link': {
            let href = props.href || '#';
            if (props.linkType === 'page' && typeof props.pageSlug === 'string' && props.pageSlug.length > 0) {
                href = props.pageSlug === '' ? '/' : `/${props.pageSlug}`;
            }
            return mapSharedLinkProps({
                ...props,
                label: getLocalizedText(props.label, 'Link'),
                href,
            }) as unknown as Record<string, unknown>;
        }

        case 'text':
            return {
                content: getLocalizedText(props.label, getLocalizedText(props.content, 'Text content')),
                as: (props.as as TextAtomProps['as']) || 'paragraph',
                size: props.size as TextAtomProps['size'],
                align: props.align as TextAtomProps['align'],
                pretty: props.pretty as boolean | undefined,
            } satisfies TextAtomProps;

        case 'image':
            return {
                src: props.src || 'https://via.placeholder.com/400x300',
                alt: getLocalizedText(props.alt, 'Image'),
                aspectRatio: (props.aspectRatio as ImageAtomProps['aspectRatio']) || '16/9',
                objectFit: (props.objectFit as ImageAtomProps['objectFit']) || 'cover',
                rounded: (props.rounded as ImageAtomProps['rounded']) || 'md',
                mediaId: props.mediaId, // Pass through for presigned URL fetching
            } satisfies ImageAtomProps & { mediaId?: unknown };

        case 'video':
            return {
                videoSrc: (props.videoSrc as string) || '',
                videoProvider: (props.videoProvider as VideoAtomProps['videoProvider']) || 'self-hosted',
                videoId: (props.videoId as string) || undefined,
                poster: (props.poster as string) || undefined,
                autoplay: (props.autoplay as boolean) || false,
                muted: (props.muted as boolean) || false,
                loop: (props.loop as boolean) || false,
                showControls: (props.controls as boolean) ?? true,
                aspectRatio: (props.aspectRatio as VideoAtomProps['aspectRatio']) || '16/9',
                rounded: (props.rounded as VideoAtomProps['rounded']) || 'md',
                mediaId: props.mediaId as string | undefined,
            } satisfies VideoAtomProps;

        case 'icon':
            return {
                name: props.iconName || 'Star',
                size: (props.size as IconAtomProps['size']) || 'md',
                color: (props.color as IconAtomProps['color']) || 'default',
            } satisfies IconAtomProps;

        case 'divider':
            return {
                orientation: (props.orientation as DividerAtomProps['orientation']) || 'horizontal',
                variant: (props.variant as DividerAtomProps['variant']) || 'solid',
                color: (props.color as DividerAtomProps['color']) || 'default',
            } satisfies DividerAtomProps;

        case 'blog-post-card':
            return {
                title: getLocalizedText(props.title, getLocalizedText(props.label, 'Blog post title')),
                excerpt: getLocalizedText(props.excerpt, getLocalizedText(props.content, 'Short article summary.')),
                category: (props.category as string) || 'News',
                date: (props.date as string) || 'Apr 14, 2026',
                readTime: (props.readTime as string) || '5 min read',
                author: (props.author as string) || 'Editorial Team',
                href: (props.href as string) || '#',
                src: (props.src as string) || '',
                alt: getLocalizedText(props.alt, 'Blog post image'),
            } satisfies BlogPostCardAtomProps;

        case 'blog-post-meta':
            return {
                category: (props.category as string) || 'News',
                date: (props.date as string) || 'Apr 14, 2026',
                readTime: (props.readTime as string) || '5 min read',
                author: (props.author as string) || 'Editorial Team',
            } satisfies BlogPostMetaAtomProps;

        default:
            return props;
    }
}
