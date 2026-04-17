import { Label } from "@/components/ui/label";
import { getVariantById, getVariantsForSectionType } from "../lib/section-catalog";
import { useBuilderStore, useSelectedNode } from "../lib/store";
import { isComponentNode, isSectionNode, type BuilderNode, } from "../lib/types";
import type { TextPropField, NumberPropField, BooleanPropField, SelectPropField, ButtonGroupPropField, ColorPropField, SliderPropField, LinkTypePropField, PageSelectPropField, ComponentVariant } from "../lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { GripVertical, Plus, RefreshCw, Trash2 } from "lucide-react";
import { PropertyFieldRenderer } from "./PropertyFieldRenderer";
import { useSensors, useSensor, PointerSensor, KeyboardSensor, type DragEndEvent, DndContext, closestCenter } from "@dnd-kit/core";
import { sortableKeyboardCoordinates, SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import React from "react";
import { useContentLocale } from "../lib/content-locale-context";
import { resolveLocale, type LocalizedPropValue } from "@sme-suite/editor-content";
import { FloatingMenu } from "./FloatingMenu";

export interface SectionPropertiesPanelProps {
    node: BuilderNode;
    onUpdateSettings: (data: Record<string, unknown>) => void;
    onSwapVariant: (variantId: string) => void;
    onAddNode: (slotName: string, node: BuilderNode) => void;
}

type PropField = TextPropField | NumberPropField | BooleanPropField | SelectPropField | ButtonGroupPropField | ColorPropField | SliderPropField | LinkTypePropField | PageSelectPropField;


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


function getLocalizedPreview(
    value: unknown,
    currentLocale: string,
    fallbackLocale: string,
): string {
    const resolved = resolveLocale(
        value as LocalizedPropValue | undefined,
        currentLocale,
        fallbackLocale,
    ).trim();

    return resolved;
}


function getNodeChipLabel(
    node: BuilderNode,
    currentLocale: string,
    fallbackLocale: string,
): string {
    if (!isComponentNode(node)) {
        return 'Section';
    }

    const content =
        getLocalizedPreview(node.props.content, currentLocale, fallbackLocale) ||
        getLocalizedPreview(node.props.label, currentLocale, fallbackLocale) ||
        getLocalizedPreview(node.props.title, currentLocale, fallbackLocale) ||
        getLocalizedPreview(node.props.excerpt, currentLocale, fallbackLocale) ||
        getLocalizedPreview(node.props.alt, currentLocale, fallbackLocale) ||
        (typeof node.props.href === 'string' ? node.props.href : '');

    if (!content) {
        return getComponentTypeLabel(node.componentType);
    }

    return content.length > 36 ? `${content.slice(0, 33)}...` : content;
}

function SortableSlotItem({
    node,
    index,
    currentLocale,
    defaultLocale,
    isSelected,
    onSelect,
    onDelete,
}: {
    node: BuilderNode;
    index: number;
    currentLocale: string;
    defaultLocale: string;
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
        : 'Section';
    const preview = getNodeChipLabel(node, currentLocale, defaultLocale);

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
        icon: { name: 'Star', size: 'md', color: 'default', strokeWidth: 2 },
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
    sectionId,
    slotName,
    slotNodes,
}: {
    sectionId: string;
    slotName: string;
    slotNodes: BuilderNode[];
}) {
    const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);
    const moveNode = useBuilderStore((state) => state.moveNode);
    const removeNode = useBuilderStore((state) => state.removeNode);
    const selectNode = useBuilderStore((state) => state.selectNode);
    const { currentLocale, defaultLocale } = useContentLocale();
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
                targetParentId: sectionId,
                targetSlotName: slotName,
                targetIndex: newIndex,
            });
        },
        [itemIds, moveNode, sectionId, slotName],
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
            <p className="text-[11px] text-muted-foreground">
                {getSlotInspectorHint(slotName)}
            </p>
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
                                index={index}
                                currentLocale={currentLocale}
                                defaultLocale={defaultLocale}
                                isSelected={selectedNodeId === slotNode.id}
                                onSelect={() => selectNode(slotNode.id)}
                                onDelete={(event) => {
                                    event.stopPropagation();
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


const ADVANCED_FIELDS: PropField[] = [
    { key: 'htmlId', label: 'Anchor ID', type: 'text', placeholder: 'about-us' },
];




const COMMON_SECTION_GROUPS: SectionFieldGroup[] = [
    {
        id: 'advanced',
        title: 'Advanced',
        description: 'Use an anchor ID if you want buttons or menus to scroll directly to this section.',
        fields: ADVANCED_FIELDS,
    },
];

function getSectionFieldGroups(variantId: string): SectionFieldGroup[] {
    return [...(SECTION_VARIANT_GROUPS[variantId] || []), ...COMMON_SECTION_GROUPS]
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
    const itemCount = slotEntries.reduce((count, [, ids]) => count + ids.length, 0);

    return (
        <div className="space-y-4 p-4">
            <div className="rounded-[1.5rem] border bg-muted/20 p-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                            Section Inspector
                        </p>
                        <h3 className="text-base font-semibold">
                            {variantMeta?.name || formatSlotLabel(node.sectionType)}
                        </h3>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                            {variantMeta?.description || 'Adjust the layout, background, and content structure for this section.'}
                        </p>
                    </div>
                    <span className="rounded-full bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                        {itemCount} item{itemCount === 1 ? '' : 's'}
                    </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full border bg-background px-2.5 py-1 text-[11px] text-muted-foreground">
                        {formatSlotLabel(node.sectionType)}
                    </span>
                    <span className="rounded-full border bg-background px-2.5 py-1 text-[11px] text-muted-foreground">
                        {slotEntries.length} slot{slotEntries.length === 1 ? '' : 's'}
                    </span>
                    <span className="rounded-full border bg-background px-2.5 py-1 text-[11px] text-muted-foreground">
                        {variantOptions.length} layout{variantOptions.length === 1 ? '' : 's'}
                    </span>
                    {typeof node.settings.htmlId === 'string' && node.settings.htmlId.length > 0 && (
                        <span className="rounded-full border bg-background px-2.5 py-1 text-[11px] font-mono text-muted-foreground">
                            #{node.settings.htmlId}
                        </span>
                    )}
                </div>
            </div>

            <SectionInspectorCard
                title="Layout"
                description="Popular builders keep section-level controls focused on layout first. Switch the section template here, then tune only the structural options that matter."
            >
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                        {variantOptions.map((variant) => (
                            <Button
                                key={variant.id}
                                variant={node.variantId === variant.id ? 'default' : 'outline'}
                                size="sm"
                                className="h-auto justify-start rounded-xl px-3 py-2 text-left"
                                onClick={() => onSwapVariant(variant.id)}
                            >
                                <div className="flex items-start gap-2">
                                    <RefreshCw className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-60" />
                                    <div className="space-y-0.5">
                                        <div className="text-xs font-medium">{variant.name}</div>
                                        <div className="text-[10px] text-current/70">{variant.id}</div>
                                    </div>
                                </div>
                            </Button>
                        ))}
                    </div>

                    {primaryGroups.length > 0 ? (
                        primaryGroups.map((group) => (
                            <div key={group.id} className="rounded-xl border bg-muted/20 p-3">
                                <div className="mb-3 space-y-1">
                                    <Label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                                        {group.title}
                                    </Label>
                                    <p className="text-xs text-muted-foreground">{group.description}</p>
                                </div>

                                {/*{group.fields.map((field) => (
                                    <PropertyFieldRenderer
                                        key={field.key}
                                        field={field}
                                        value={node.settings[field.key]}
                                        onChange={(val) => onUpdateSettings({ [field.key]: val })}
                                    />
                                ))}*/}
                            </div>
                        ))
                    ) : (
                        <p className="text-xs italic text-muted-foreground">
                            This section layout does not need any extra structural controls.
                        </p>
                    )}
                </div>
            </SectionInspectorCard>

            {backgroundGroup && (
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
            )}

            <SectionInspectorCard
                title="Content Structure"
                description="Sections should expose structure, not full content editing. Jump into a slot item or add the next obvious piece of content."
            >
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
            </SectionInspectorCard>

            {advancedGroup && (
                <SectionInspectorCard
                    title={advancedGroup.title}
                    description={advancedGroup.description}
                >
                    <div className="space-y-1">
                        {advancedGroup.fields.map((field) => (
                            <PropertyFieldRenderer
                                key={field.key}
                                field={field}
                                value={node.settings[field.key]}
                                onChange={(val) => onUpdateSettings({ [field.key]: val })}
                            />
                        ))}
                    </div>
                </SectionInspectorCard>
            )}
        </div>
    );
};

export const PageEditorSectionInspectorWindow: React.FC = () => {
    const selectedNode = useSelectedNode();
    const updateSettings = useBuilderStore((state) => state.updateSettings);
    const swapSectionVariant = useBuilderStore((state) => state.swapSectionVariant);
    const addNode = useBuilderStore((state) => state.addNode);

    if (!selectedNode || !isSectionNode(selectedNode)) return null;

    const variantMeta = getVariantById(selectedNode.variantId);

    return (
        <FloatingMenu
            open
            width={420}
            resetKey={selectedNode.id}
            getAnchorElement={() => document.querySelector(`[data-node-id="${selectedNode.id}"]`)}
            title={
                <div className="min-w-0">
                    <p className="text-sm font-medium">Section</p>
                    <p className="truncate text-xs text-muted-foreground">
                        {variantMeta?.name || formatSlotLabel(selectedNode.sectionType)}
                    </p>
                </div>
            }
            contentClassName="max-h-[min(78vh,780px)] space-y-0 overflow-y-auto p-0"
        >
            <SectionPropertiesPanel
                node={selectedNode}
                onUpdateSettings={(data) => updateSettings(selectedNode.id, data)}
                onSwapVariant={(variantId) => swapSectionVariant(selectedNode.id, variantId)}
                onAddNode={(slotName, node) => addNode(selectedNode.id, slotName, node)}
            />
        </FloatingMenu>
    );
};
