import { Label } from "@/components/ui/label";
import { getSlotMode, getVariantById, getVariantsForSectionType } from "../lib/section-catalog";
import { useBuilderStore, useSelectedNode } from "../lib/store";
import { isComponentNode, isSectionNode, isSlotItemNode, type BuilderNode, } from "../lib/types";
import type { TextPropField, NumberPropField, BooleanPropField, SelectPropField, ButtonGroupPropField, ColorPropField, SliderPropField, LinkTypePropField, PageSelectPropField, IconSearchPropField, ComponentVariant } from "../lib/types";
import { DEFAULT_ICON_NAME } from "@sme-suite/editor-content";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { GripVertical, Plus, Trash2, ArrowRightLeft, ChevronRight, X } from "lucide-react";
import { PropertyFieldRenderer } from "./PropertyFieldRenderer";
import { useSensors, useSensor, PointerSensor, KeyboardSensor, type DragEndEvent, DndContext, closestCenter } from "@dnd-kit/core";
import { sortableKeyboardCoordinates, SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import React, { useCallback, useEffect } from "react";
import { FloatingNavMenu, useNav, type Screen } from "./FloatingMenu/FloatingNavMenu";

export interface SectionPropertiesPanelProps {
    node: BuilderNode;
    onUpdateSettings: (data: Record<string, unknown>) => void;
    onSwapVariant: (variantId: string) => void;
    onAddNode: (slotName: string, node: BuilderNode) => void;
    onOpenVariants?: () => void;
    onOpenSlot?: (slotName: string) => void;
}

type PropField = TextPropField | NumberPropField | BooleanPropField | SelectPropField | ButtonGroupPropField | ColorPropField | SliderPropField | LinkTypePropField | PageSelectPropField | IconSearchPropField;


interface SectionFieldGroup {
    id: string;
    title: string;
    description: string;
    fields: PropField[];
}

const ALIGNMENT_FIELD: ButtonGroupPropField = {
    key: 'alignment',
    label: 'Alignment',
    type: 'button-group',
    options: [
        { value: 'left', label: 'Left' },
        { value: 'center', label: 'Center' },
        { value: 'right', label: 'Right' },
    ],
};

const SIDE_POSITION_FIELD: ButtonGroupPropField = {
    key: 'mediaPosition',
    label: 'Media Position',
    type: 'button-group',
    options: [
        { value: 'left', label: 'Left' },
        { value: 'right', label: 'Right' },
    ],
};

const IMAGE_POSITION_FIELD: ButtonGroupPropField = {
    key: 'imagePosition',
    label: 'Image Position',
    type: 'button-group',
    options: [
        { value: 'left', label: 'Left' },
        { value: 'right', label: 'Right' },
    ],
};

const FORM_POSITION_FIELD: ButtonGroupPropField = {
    key: 'formPosition',
    label: 'Form Position',
    type: 'button-group',
    options: [
        { value: 'left', label: 'Left' },
        { value: 'right', label: 'Right' },
    ],
};

const COLUMNS_2_3_FIELD: ButtonGroupPropField = {
    key: 'columns',
    label: 'Columns',
    type: 'button-group',
    options: [
        { value: '2', label: '2' },
        { value: '3', label: '3' },
    ],
};

const COLUMNS_2_3_4_FIELD: ButtonGroupPropField = {
    key: 'columns',
    label: 'Columns',
    type: 'button-group',
    options: [
        { value: '2', label: '2' },
        { value: '3', label: '3' },
        { value: '4', label: '4' },
    ],
};

const SECTION_VARIANT_GROUPS: Record<string, SectionFieldGroup[]> = {
    'navbar-simple': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Keep the navigation pinned when the page scrolls.',
            fields: [{ key: 'sticky', label: 'Sticky header', type: 'boolean', description: 'Keep the navbar visible while scrolling' }],
        },
    ],
    'hero-background': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Set the text alignment and section height before adjusting visuals.',
            fields: [
                ALIGNMENT_FIELD,
                {
                    key: 'minHeight',
                    label: 'Height',
                    type: 'select',
                    options: [
                        { value: 'screen', label: 'Full Screen' },
                        { value: 'large', label: 'Large (85vh)' },
                        { value: 'medium', label: 'Medium (65vh)' },
                    ],
                },
            ],
        },
        {
            id: 'overlay',
            title: 'Overlay',
            description: 'Improve contrast so text stays readable over the background media.',
            fields: [
                {
                    key: 'overlayColor',
                    label: 'Overlay Color',
                    type: 'select',
                    options: [
                        { value: 'dark', label: 'Dark' },
                        { value: 'light', label: 'Light' },
                        { value: 'primary', label: 'Primary' },
                    ],
                },
                {
                    key: 'overlayOpacity',
                    label: 'Overlay Opacity',
                    type: 'slider',
                    min: 0,
                    max: 100,
                    step: 10,
                },
            ],
        },
    ],
    'hero-centered': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Centered heroes usually need only alignment control.',
            fields: [ALIGNMENT_FIELD],
        },
    ],
    'hero-split': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Swap the content and media sides without changing the section template.',
            fields: [SIDE_POSITION_FIELD],
        },
    ],
    'features-grid': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Control the density of the feature cards grid.',
            fields: [COLUMNS_2_3_4_FIELD],
        },
    ],
    'cta-banner': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Use an accent background when this section should feel more promotional.',
            fields: [{ key: 'accentBackground', label: 'Accent background', type: 'boolean', description: 'Use the primary theme color as the section background' }],
        },
    ],
    'content-text': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Keep text-heavy sections readable by controlling the reading width.',
            fields: [
                {
                    key: 'maxWidth',
                    label: 'Content Width',
                    type: 'select',
                    options: [
                        { value: 'sm', label: 'Narrow' },
                        { value: 'md', label: 'Comfortable' },
                        { value: 'lg', label: 'Wide' },
                        { value: 'full', label: 'Full Width' },
                    ],
                },
            ],
        },
    ],
    'content-with-image': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Swap which side the image sits on.',
            fields: [IMAGE_POSITION_FIELD],
        },
    ],
    'testimonials-grid': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Reduce columns when each testimonial needs more breathing room.',
            fields: [COLUMNS_2_3_FIELD],
        },
    ],
    'stats-row': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Use the accent background when this strip should stand out between sections.',
            fields: [{ key: 'accentBackground', label: 'Accent background', type: 'boolean', description: 'Use the primary theme color as the section background' }],
        },
    ],
    'pricing-cards': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Choose how many pricing tiers should sit in one row.',
            fields: [COLUMNS_2_3_4_FIELD],
        },
    ],
    'faq-accordion': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Switch to two columns when the FAQ list becomes long.',
            fields: [{ key: 'twoColumn', label: 'Two-column layout', type: 'boolean', description: 'Display the questions in two columns on larger screens' }],
        },
    ],
    'team-grid': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Adjust the number of team cards shown per row.',
            fields: [COLUMNS_2_3_4_FIELD],
        },
    ],
    'gallery-grid': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Control how dense the gallery feels.',
            fields: [
                COLUMNS_2_3_4_FIELD,
                {
                    key: 'gap',
                    label: 'Gap',
                    type: 'button-group',
                    options: [
                        { value: 'none', label: 'None' },
                        { value: 'sm', label: 'S' },
                        { value: 'md', label: 'M' },
                    ],
                },
            ],
        },
    ],
    'contact-split': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Choose which side the form appears on.',
            fields: [FORM_POSITION_FIELD],
        },
    ],
    'timeline-list': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Left-aligned is simpler; alternating adds more motion.',
            fields: [
                {
                    key: 'layout',
                    label: 'Timeline Layout',
                    type: 'button-group',
                    options: [
                        { value: 'left', label: 'Left' },
                        { value: 'alternating', label: 'Alternating' },
                    ],
                },
            ],
        },
    ],
    'newsletter-section': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Turn on the accent background if this signup should read like a strong callout.',
            fields: [{ key: 'accentBackground', label: 'Accent background', type: 'boolean', description: 'Use the primary theme color as the section background' }],
        },
    ],
    'blog-grid': [
        {
            id: 'layout',
            title: 'Layout',
            description: 'Set how many stories appear across each row.',
            fields: [COLUMNS_2_3_FIELD],
        },
    ],
};

interface SectionFieldGroup {
    id: string;
    title: string;
    description: string;
    fields: PropField[];
}



const QUICK_ADD_BY_SLOT: Record<string, ComponentVariant[]> = {
    body: ['text', 'divider', 'badge'],
    header: ['text', 'badge'],
    actions: ['button', 'link', 'badge'],
    media: ['image', 'video', 'icon'],
    video: ['video', 'image'],
    links: ['link'],
    logo: ['image', 'icon', 'text'],
    social: ['link', 'icon'],
    info: ['text', 'link', 'badge'],
    form: ['text', 'button'],
    default: ['text', 'button', 'image'],
};

function getSlotInspectorHint(slotName: string): string {
    if (slotName === 'items' || slotName === 'featured') {
        return 'Drag to define the repeating content order for this pattern.';
    }

    return 'Drag to reorder this slot and select an item to edit its content.';
}

function getComponentTypeLabel(componentType: ComponentVariant): string {
    switch (componentType) {
        case 'blog-post-card':
            return 'Blog Card';
        case 'blog-post-meta':
            return 'Blog Meta';
        case 'text':
            return 'Text';
        case 'button':
            return 'Button';
        case 'link':
            return 'Link';
        case 'badge':
            return 'Badge';
        case 'image':
            return 'Image';
        case 'video':
            return 'Video';
        case 'icon':
            return 'Icon';
        case 'divider':
            return 'Divider';
        default:
            return componentType;
    }
}


function getPreviewText(value: unknown): string {
    return typeof value === 'string' ? value.trim() : '';
}


function getNodeChipLabel(
    node: BuilderNode,
    nodes: Record<string, BuilderNode>,
): string {
    if (isSlotItemNode(node)) {
        const firstComponent = (node.slots.content ?? [])
            .map((childId) => nodes[childId])
            .find((child): child is BuilderNode => Boolean(child));

        if (firstComponent && isComponentNode(firstComponent)) {
            return getNodeChipLabel(firstComponent, nodes);
        }

        return `${node.itemType} item`;
    }

    if (!isComponentNode(node)) {
        return 'Section';
    }

    const content =
        getPreviewText(node.props.content) ||
        getPreviewText(node.props.label) ||
        getPreviewText(node.props.title) ||
        getPreviewText(node.props.excerpt) ||
        getPreviewText(node.props.alt) ||
        (typeof node.props.href === 'string' ? node.props.href : '');

    if (!content) {
        return getComponentTypeLabel(node.componentType);
    }

    return content.length > 36 ? `${content.slice(0, 33)}...` : content;
}

function SortableSlotItem({
    node,
    nodes,
    index,
    isSelected,
    onSelect,
    onDelete,
}: {
    node: BuilderNode;
    nodes: Record<string, BuilderNode>;
    index: number;
    isSelected: boolean;
    onSelect: () => void;
    onDelete: (event: React.MouseEvent<HTMLButtonElement>) => void;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        setActivatorNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: node.id });

    const style: React.CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.6 : 1,
        zIndex: isDragging ? 50 : undefined,
    };

    const itemLabel = isComponentNode(node)
        ? getComponentTypeLabel(node.componentType)
        : isSlotItemNode(node)
            ? `${node.itemType} item`
            : 'Section';
    const preview = getNodeChipLabel(node, nodes);

    return (
        <div
            ref={setNodeRef}
            style={style}
            onClick={onSelect}
            className={cn(
                'group flex items-center gap-2 rounded-xl border bg-background p-2 text-left transition-colors',
                'hover:border-primary/30 hover:bg-primary/5',
                isSelected && 'border-primary/40 bg-primary/5',
                isDragging && 'shadow-md',
            )}
        >
            <button
                type="button"
                ref={setActivatorNodeRef}
                className="text-muted-foreground/50 hover:text-muted-foreground cursor-grab active:cursor-grabbing shrink-0"
                onClick={(event) => event.stopPropagation()}
                {...attributes}
                {...listeners}
            >
                <GripVertical className="h-4 w-4" />
            </button>

            <div className="flex h-6 min-w-6 items-center justify-center rounded-full bg-muted px-2 text-[11px] font-medium text-muted-foreground">
                {index + 1}
            </div>

            <div className="min-w-0 flex-1">
                <div className="text-xs font-medium">{itemLabel}</div>
                <div className="truncate text-xs text-muted-foreground">{preview}</div>
            </div>

            <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
                onClick={onDelete}
            >
                <Trash2 className="h-3.5 w-3.5" />
            </Button>
        </div>
    );
}

function getDefaultPropsForComponent(componentType: ComponentVariant): Record<string, unknown> {
    const defaults: Partial<Record<ComponentVariant, Record<string, unknown>>> = {
        button: { label: 'Click me', variant: 'primary', size: 'md', disabled: false },
        badge: { label: 'New', variant: 'primary', size: 'md' },
        link: { label: 'Learn more', href: '#', linkType: 'url', variant: 'default', size: 'md', openInNewTab: false },
        icon: { iconName: DEFAULT_ICON_NAME, size: 'md', color: 'default', strokeWidth: 2 },
        image: { src: '', alt: 'Image', aspectRatio: 'auto', objectFit: 'cover', rounded: 'md' },
        video: { videoSrc: '', videoProvider: 'self-hosted', videoId: '', poster: '', autoplay: false, muted: false, loop: false, controls: true, aspectRatio: '16/9', rounded: 'md' },
        text: { content: 'Text content', as: 'paragraph', size: 'Base', align: 'left' },
        divider: { orientation: 'horizontal', variant: 'solid', thickness: 'thin', color: 'default', length: 'full', spacing: 'md' },
        'blog-post-card': {
            title: 'Blog post title',
            excerpt: 'Short article summary.',
            category: 'News',
            date: 'Apr 14, 2026',
            readTime: '5 min read',
            author: 'Editorial Team',
            href: '#',
            src: '',
            alt: 'Blog post image',
        },
        'blog-post-meta': {
            category: 'News',
            date: 'Apr 14, 2026',
            readTime: '5 min read',
            author: 'Editorial Team',
        },
    };

    return defaults[componentType] || {};
}

function SlotInspectorList({
    parentId,
    slotName,
    slotNodes,
    onAfterChange,
    onDeleteNode,
}: {
    parentId: string;
    slotName: string;
    slotNodes: BuilderNode[];
    onAfterChange?: () => void;
    onDeleteNode?: (nodeId: string) => void;
}) {
    const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);
    const nodes = useBuilderStore((state) => state.page.nodes);
    const moveNode = useBuilderStore((state) => state.moveNode);
    const removeNode = useBuilderStore((state) => state.removeNode);
    const selectNode = useBuilderStore((state) => state.selectNode);
    const itemIds = slotNodes.map((slotNode) => slotNode.id);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    const handleDragEnd = React.useCallback(
        (event: DragEndEvent) => {
            const { active, over } = event;
            if (!over || active.id === over.id) return;

            const oldIndex = itemIds.indexOf(String(active.id));
            const newIndex = itemIds.indexOf(String(over.id));
            if (oldIndex === -1 || newIndex === -1) return;

            moveNode({
                nodeId: String(active.id),
                targetParentId: parentId,
                targetSlotName: slotName,
                targetIndex: newIndex,
            });
            onAfterChange?.();
        },
        [itemIds, moveNode, onAfterChange, parentId, slotName],
    );

    if (slotNodes.length === 0) {
        return (
            <p className="mt-3 text-xs italic text-muted-foreground">
                No content in this slot yet.
            </p>
        );
    }

    return (
        <div className="mt-3 space-y-2">
            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
                    <div className="space-y-2">
                        {slotNodes.map((slotNode, index) => (
                            <SortableSlotItem
                                key={slotNode.id}
                                node={slotNode}
                                nodes={nodes}
                                index={index}
                                isSelected={selectedNodeId === slotNode.id}
                                onSelect={() => {
                                    if (isSlotItemNode(slotNode)) {
                                        const firstChildId = slotNode.slots.content?.[0];
                                        selectNode(firstChildId ?? slotNode.id);
                                        return;
                                    }

                                    selectNode(slotNode.id);
                                }}
                                onDelete={(event) => {
                                    event.stopPropagation();
                                    if (onDeleteNode) {
                                        onDeleteNode(slotNode.id);
                                        return;
                                    }

                                    removeNode(slotNode.id);
                                }}
                            />
                        ))}
                    </div>
                </SortableContext>
            </DndContext>
        </div>
    );
}

function getQuickAddOptions(sectionType: string, slotName: string): ComponentVariant[] {
    if (sectionType === 'blog' && (slotName === 'items' || slotName === 'featured')) {
        return ['blog-post-card', 'blog-post-meta'];
    }

    return QUICK_ADD_BY_SLOT[slotName] || QUICK_ADD_BY_SLOT.default;
}



function getSectionFieldGroups(variantId: string): SectionFieldGroup[] {
    return [...(SECTION_VARIANT_GROUPS[variantId] || [])]
        .filter((group) => group.fields.length > 0);
}

function formatSlotLabel(slotName: string): string {
    return slotName
        .split(/[-_]/g)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

interface SectionInspectorCardProps {
    title: string;
    description: string;
    children: React.ReactNode;
    className?: string;
}

const SectionInspectorCard: React.FC<SectionInspectorCardProps> = ({
    title,
    description,
    children,
    className,
}) => (
    <div className={cn('rounded-[1.25rem] border bg-background/80 p-4', className)}>
        <div className="mb-3 space-y-1">
            <Label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {title}
            </Label>
            <p className="text-xs leading-relaxed text-muted-foreground">
                {description}
            </p>
        </div>
        {children}
    </div>
);

export const SectionPropertiesPanel: React.FC<SectionPropertiesPanelProps> = ({
    node,
    onUpdateSettings,
    onSwapVariant,
    onAddNode,
    onOpenVariants,
    onOpenSlot,
}) => {
    if (!isSectionNode(node)) return null;

    const variantOptions = getVariantsForSectionType(node.sectionType);
    const variantMeta = getVariantById(node.variantId);
    const nodes = useBuilderStore((state) => state.page.nodes);
    const selectNode = useBuilderStore((state) => state.selectNode);
    const fieldGroups = getSectionFieldGroups(node.variantId);
    const primaryGroups = fieldGroups.filter(
        (group) => group.id !== 'background' && group.id !== 'advanced'
    );
    const backgroundGroup = fieldGroups.find((group) => group.id === 'background');
    const advancedGroup = fieldGroups.find((group) => group.id === 'advanced');
    const slotEntries = Object.entries(node.slots);
    return (
        <div className="space-y-4 px-2 pt-2">
            <div className="flex flex-col gap-1">
                <button
                    type="button"
                    onClick={onOpenVariants}
                    disabled={!onOpenVariants}
                    className={cn(
                        "mt-1 flex w-full items-center rounded-md px-1 py-1 transition-colors duration-200",
                        onOpenVariants ? "hover:bg-neutral-100" : "cursor-default",
                    )}
                >
                    <div className="flex h-14 w-32 items-center justify-center rounded-md bg-neutral-300 text-xs font-medium text-neutral-700">
                        {variantMeta?.name ?? "Layout"}
                    </div>
                    <div className="pl-3 flex gap-2 justify-between items-center w-full">
                        <div className="flex flex-col items-start">
                            <span className="text-sm font-medium">{variantMeta?.name}</span>
                            <span className="text-xs text-muted-foreground">Layout</span>
                        </div>
                        {onOpenVariants ? (
                            <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
                        ) : null}
                    </div>
                </button>
            </div>

            <div className="space-y-1 px-1">
                <Label className="text-xs text-muted-foreground">Section Type</Label>
                <p className="text-sm font-medium">{formatSlotLabel(node.sectionType)}</p>
            </div>

            <div className="space-y-1">
                <Label className="px-1 text-xs text-muted-foreground">Slots</Label>
                {slotEntries.map(([slotName, ids]) => (
                    <button
                        key={slotName}
                        type="button"
                        onClick={() => onOpenSlot?.(slotName)}
                        disabled={!onOpenSlot}
                        className={cn(
                            "flex w-full items-center rounded-md px-1 py-1 transition-colors duration-200",
                            onOpenSlot ? "hover:bg-neutral-100" : "cursor-default",
                        )}
                    >
                        <div className="flex h-14 w-14 items-center justify-center rounded-md bg-neutral-300 text-sm font-medium text-neutral-700">
                            {ids.length}
                        </div>
                        <div className="flex w-full items-center justify-between gap-2 pl-3">
                            <div className="flex flex-col items-start">
                                <span className="text-sm font-medium">{formatSlotLabel(slotName)}</span>
                                <span className="text-xs text-muted-foreground">
                                    {getSlotMode(node.variantId, slotName) === 'structured' ? 'Structured' : 'Basic'} · {ids.length} item{ids.length === 1 ? "" : "s"}
                                </span>
                            </div>
                            {onOpenSlot ? (
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            ) : null}
                        </div>
                    </button>
                ))}
            </div>


            {/*
            {
                backgroundGroup && (
                    <SectionInspectorCard
                        title={backgroundGroup.title}
                        description={backgroundGroup.description}
                    >
                        <div className="space-y-1">
                            {backgroundGroup.fields.map((field) => (
                                <PropertyFieldRenderer
                                    key={field.key}
                                    field={field}
                                    value={node.settings[field.key]}
                                    onChange={(val) => onUpdateSettings({ [field.key]: val })}
                                />
                            ))}
                        </div>
                    </SectionInspectorCard>
                )
            }

            <div className="space-y-3">
                {slotEntries.map(([slotName, ids]) => {
                    const slotNodes = ids
                        .map((id) => nodes[id])
                        .filter((slotNode): slotNode is BuilderNode => Boolean(slotNode));
                    const quickAddOptions = getQuickAddOptions(node.sectionType, slotName);

                    return (
                        <div key={slotName} className="rounded-xl border bg-muted/20 p-3">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <Label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                                        {formatSlotLabel(slotName)}
                                    </Label>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {ids.length} item{ids.length === 1 ? '' : 's'} in this slot
                                    </p>
                                </div>
                                <span className="rounded-full bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                                    {ids.length}
                                </span>
                            </div>

                            <SlotInspectorList
                                sectionId={node.id}
                                slotName={slotName}
                                slotNodes={slotNodes}
                            />

                            <div className="mt-3 flex flex-wrap gap-2">
                                {quickAddOptions.map((componentType) => (
                                    <Button
                                        key={componentType}
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-8 rounded-lg text-xs"
                                        onClick={() => {
                                            const newNode: BuilderNode = {
                                                id: crypto.randomUUID(),
                                                type: 'COMPONENT',
                                                parentId: node.id,
                                                slotName,
                                                componentType,
                                                props: getDefaultPropsForComponent(componentType),
                                            };

                                            onAddNode(slotName, newNode);
                                            selectNode(newNode.id);
                                        }}
                                    >
                                        <Plus className="mr-1.5 h-3 w-3 opacity-60" />
                                        {getComponentTypeLabel(componentType)}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
            */}
        </div >
    );
};

interface SectionSlotPanelProps {
    node: BuilderNode;
    slotName: string;
    onAddNode: (slotName: string, node: BuilderNode) => void;
    onAddStructuredItem: (slotName: string) => void;
    onSyncStructuredSlot: (slotName: string) => void;
    onOpenTemplate: (slotName: string) => void;
}

const SectionSlotPanel: React.FC<SectionSlotPanelProps> = ({
    node,
    slotName,
    onAddNode,
    onAddStructuredItem,
    onSyncStructuredSlot,
    onOpenTemplate,
}) => {
    const nodes = useBuilderStore((state) => state.page.nodes);
    const removeNode = useBuilderStore((state) => state.removeNode);
    const selectNode = useBuilderStore((state) => state.selectNode);

    if (!isSectionNode(node)) return null;

    const slotIds = node.slots[slotName] ?? [];
    const slotNodes = slotIds
        .map((id) => nodes[id])
        .filter((slotNode): slotNode is BuilderNode => Boolean(slotNode));
    const quickAddOptions = getQuickAddOptions(node.sectionType, slotName);
    const slotMode = getSlotMode(node.variantId, slotName);

    if (slotMode === 'structured') {
        return (
            <div className="space-y-4 px-2 pt-2">
                <div className="space-y-1 px-1">
                    <Label className="text-xs text-muted-foreground">Structured Slot</Label>
                    <p className="text-sm font-medium">{formatSlotLabel(slotName)}</p>
                    <p className="text-xs text-muted-foreground">
                        Reorder items here. Edit content directly on the canvas and manage the shared structure in template mode.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2 px-1">
                    <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg text-xs" onClick={() => onAddStructuredItem(slotName)}>
                        <Plus className="mr-1.5 h-3 w-3 opacity-60" />
                        Add item
                    </Button>
                    <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg text-xs" onClick={() => onOpenTemplate(slotName)}>
                        <ArrowRightLeft className="mr-1.5 h-3 w-3 opacity-60" />
                        Edit template
                    </Button>
                </div>

                <SlotInspectorList
                    parentId={node.id}
                    slotName={slotName}
                    slotNodes={slotNodes}
                />
            </div>
        );
    }

    return (
        <div className="space-y-4 px-2 pt-2">
            <div className="space-y-1 px-1">
                <Label className="text-xs text-muted-foreground">Basic Slot</Label>
                <p className="text-sm font-medium">{formatSlotLabel(slotName)}</p>
            </div>

            <SlotInspectorList
                parentId={node.id}
                slotName={slotName}
                slotNodes={slotNodes}
            />

            <div className="mt-3 flex flex-wrap gap-2">
                {quickAddOptions.map((componentType) => (
                    <Button
                        key={componentType}
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg text-xs"
                        onClick={() => {
                            const newNode: BuilderNode = {
                                id: crypto.randomUUID(),
                                type: 'COMPONENT',
                                parentId: node.id,
                                slotName,
                                componentType,
                                props: getDefaultPropsForComponent(componentType),
                            };

                            onAddNode(slotName, newNode);
                            selectNode(newNode.id);
                        }}
                    >
                        <Plus className="mr-1.5 h-3 w-3 opacity-60" />
                        {getComponentTypeLabel(componentType)}
                    </Button>
                ))}
            </div>
        </div>
    );
};

interface StructuredSlotTemplatePanelProps {
    node: BuilderNode;
    slotName: string;
    onAddNode: (slotName: string, node: BuilderNode) => void;
    onSyncStructuredSlot: (slotName: string) => void;
}

const StructuredSlotTemplatePanel: React.FC<StructuredSlotTemplatePanelProps> = ({
    node,
    slotName,
    onAddNode,
    onSyncStructuredSlot,
}) => {
    const nodes = useBuilderStore((state) => state.page.nodes);
    const removeNode = useBuilderStore((state) => state.removeNode);

    if (!isSectionNode(node)) return null;

    const templateItemId = node.structuredSlots?.[slotName]?.templateItemId;
    if (!templateItemId) {
        return (
            <div className="space-y-2 px-3 pt-3 text-sm text-muted-foreground">
                Template not available for this slot.
            </div>
        );
    }

    const templateNode = nodes[templateItemId];
    if (!templateNode || !isSlotItemNode(templateNode)) {
        return null;
    }

    const templateChildren = (templateNode.slots.content ?? [])
        .map((id) => nodes[id])
        .filter((child): child is BuilderNode => Boolean(child));
    const quickAddOptions = getQuickAddOptions(node.sectionType, slotName);

    return (
        <div className="space-y-4 px-2 pt-2">
            <div className="space-y-1 px-1">
                <Label className="text-xs text-muted-foreground">Template Mode</Label>
                <p className="text-sm font-medium">{formatSlotLabel(slotName)}</p>
                <p className="text-xs text-muted-foreground">
                    Add, remove, or reorder template fields. Structure changes sync across all items while preserving each item’s own values.
                </p>
            </div>

            <SlotInspectorList
                parentId={templateNode.id}
                slotName="content"
                slotNodes={templateChildren}
                onAfterChange={() => onSyncStructuredSlot(slotName)}
                onDeleteNode={(nodeId) => {
                    removeNode(nodeId);
                    onSyncStructuredSlot(slotName);
                }}
            />

            <div className="flex flex-wrap gap-2">
                {quickAddOptions.map((componentType) => (
                    <Button
                        key={componentType}
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg text-xs"
                        onClick={() => {
                            const newNode: BuilderNode = {
                                id: crypto.randomUUID(),
                                type: 'COMPONENT',
                                parentId: templateNode.id,
                                slotName: 'content',
                                templateKey: crypto.randomUUID(),
                                componentType,
                                props: getDefaultPropsForComponent(componentType),
                            };

                            onAddNode('content', newNode);
                            onSyncStructuredSlot(slotName);
                        }}
                    >
                        <Plus className="mr-1.5 h-3 w-3 opacity-60" />
                        {getComponentTypeLabel(componentType)}
                    </Button>
                ))}
            </div>
        </div>
    );
};

interface SectionVariantPanelProps {
    node: BuilderNode;
    onSwapVariant: (variantId: string) => void;
}

const SectionVariantPanel: React.FC<SectionVariantPanelProps> = ({
    node,
    onSwapVariant,
}) => {
    if (!isSectionNode(node)) return null;

    const variantOptions = getVariantsForSectionType(node.sectionType);

    return (
        <div className="space-y-3 px-2 pt-2">
            <div className="space-y-1 px-1">
                <Label className="text-xs text-muted-foreground">Section Type</Label>
                <p className="text-sm font-medium">{formatSlotLabel(node.sectionType)}</p>
                <p className="text-xs text-muted-foreground">
                    Choose a different layout for this section.
                </p>
            </div>

            <div className="space-y-2">
                {variantOptions.map((variant) => {
                    const isActive = variant.id === node.variantId;
                    const variantMeta = getVariantById(variant.id);

                    return (
                        <button
                            key={variant.id}
                            type="button"
                            onClick={() => onSwapVariant(variant.id)}
                            className={cn(
                                "w-full rounded-xl border p-3 text-left transition-colors",
                                isActive
                                    ? "border-primary bg-primary/5"
                                    : "border-border bg-background hover:border-primary/30 hover:bg-muted/40",
                            )}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="space-y-1">
                                    <p className="text-sm font-medium">{variant.name}</p>
                                    <p className="text-xs leading-relaxed text-muted-foreground">
                                        {variantMeta?.description ?? "Change this section to a different layout."}
                                    </p>
                                </div>
                                {isActive ? (
                                    <span className="rounded-full bg-primary/10 px-2 py-1 text-[11px] font-medium text-primary">
                                        Current
                                    </span>
                                ) : null}
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export const PageEditorSectionInspectorWindow: React.FC = () => {
    const selectedNode = useSelectedNode();
    const selectNode = useBuilderStore((state) => state.selectNode);
    const updateSettings = useBuilderStore((state) => state.updateSettings);
    const swapSectionVariant = useBuilderStore((state) => state.swapSectionVariant);
    const addNode = useBuilderStore((state) => state.addNode);
    const addStructuredSlotItem = useBuilderStore((state) => state.addStructuredSlotItem);
    const syncStructuredSlot = useBuilderStore((state) => state.syncStructuredSlot);
    const nav = useNav({ id: "section", title: "Section" });
    const selectedSectionId =
        selectedNode && isSectionNode(selectedNode) ? selectedNode.id : null;

    useEffect(() => {
        nav.reset({ id: "section", title: "Section" });
    }, [nav.reset, selectedSectionId]);

    const getAnchorElement = useCallback(() => {
        if (!selectedSectionId) {
            return null;
        }

        return document.querySelector(`[data-node-id="${selectedSectionId}"]`);
    }, [selectedSectionId]);

    if (!selectedNode || !isSectionNode(selectedNode)) return null;

    const handleOpenVariants = () => {
        nav.push({ id: "variants", title: "Swap Layout" });
    };

    const handleOpenSlot = (slotName: string) => {
        nav.push({
            id: "slot",
            title: formatSlotLabel(slotName),
            props: { slotName },
        });
    };

    const handleOpenTemplate = (slotName: string) => {
        syncStructuredSlot(selectedNode.id, slotName);
        nav.push({
            id: "template",
            title: `${formatSlotLabel(slotName)} Template`,
            props: { slotName },
        });
    };

    return (
        <FloatingNavMenu
            open
            nav={nav}
            key={selectedNode.id}
            resetKey={selectedNode.id}
            getAnchorElement={getAnchorElement}
            actions={
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    onClick={(event) => {
                        event.stopPropagation();
                        selectNode(null);
                    }}
                >
                    <X className="h-4 w-4" />
                </Button>
            }
            renderScreen={(screen: Screen) => {
                switch (screen.id) {
                    case "variants":
                        return (
                            <SectionVariantPanel
                                node={selectedNode}
                                onSwapVariant={(variantId) => swapSectionVariant(selectedNode.id, variantId)}
                            />
                        );
                    case "slot": {
                        const { slotName } = (screen.props ?? {}) as { slotName?: string };
                        if (!slotName) return null;

                        return (
                            <SectionSlotPanel
                                node={selectedNode}
                                slotName={slotName}
                                onAddNode={(slotName, node) => addNode(selectedNode.id, slotName, node)}
                                onAddStructuredItem={(slotName) => addStructuredSlotItem(selectedNode.id, slotName)}
                                onSyncStructuredSlot={(slotName) => syncStructuredSlot(selectedNode.id, slotName)}
                                onOpenTemplate={handleOpenTemplate}
                            />
                        );
                    }
                    case "template": {
                        const { slotName } = (screen.props ?? {}) as { slotName?: string };
                        if (!slotName) return null;

                        const templateItemId = selectedNode.structuredSlots?.[slotName]?.templateItemId;
                        if (!templateItemId) return null;

                        return (
                            <StructuredSlotTemplatePanel
                                node={selectedNode}
                                slotName={slotName}
                                onAddNode={(_innerSlotName, node) => addNode(templateItemId, 'content', node)}
                                onSyncStructuredSlot={(slotName) => syncStructuredSlot(selectedNode.id, slotName)}
                            />
                        );
                    }
                    case "section":
                    default:
                        return (
                            <SectionPropertiesPanel
                                node={selectedNode}
                                onUpdateSettings={(data) => updateSettings(selectedNode.id, data)}
                                onSwapVariant={(variantId) => swapSectionVariant(selectedNode.id, variantId)}
                                onAddNode={(slotName, node) => addNode(selectedNode.id, slotName, node)}
                                onOpenVariants={handleOpenVariants}
                                onOpenSlot={handleOpenSlot}
                            />
                        );
                }
            }}
            contentClassName="max-h-[min(78vh,780px)] space-y-0 overflow-y-auto p-0"
        />
    );
};
