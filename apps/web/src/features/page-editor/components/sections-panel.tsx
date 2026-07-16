import * as React from 'react';
import { GripVertical, Trash2, type LucideIcon, Sparkles, Navigation2, LayoutGrid, Image, MessageSquareQuote, Newspaper, Footprints, LayoutTemplate } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useBuilderStore } from '../lib/store';
import { isSectionNode, type SectionNode } from '../lib/types';
import { fromVariantId, getRegistryEntry } from '@sme-suite/editor-content';
import { Trans, useLingui } from '@lingui/react/macro';

const SECTION_TYPE_ICON_MAP: Record<string, LucideIcon> = {
  hero: Sparkles,
  navbar: Navigation2,
  features: LayoutGrid,
  media: Image,
  testimonials: MessageSquareQuote,
  footer: Footprints,
  blog: Newspaper,
};

function useSectionTypeLabels(): Record<string, string> {
  const { t } = useLingui();
  return {
    hero: t`Hero`,
    navbar: t`Navigation`,
    features: t`Features`,
    media: t`Media`,
    testimonials: t`Testimonials`,
    footer: t`Footer`,
  };
}

function SortableSectionItem({
  section,
  isSelected,
  onSelect,
  onDelete,
}: {
  section: SectionNode;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: (e: React.MouseEvent) => void;
}) {
  const sectionTypeLabels = useSectionTypeLabels();
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  const { type: sectionType } = fromVariantId(section.variantId);
  const entry = getRegistryEntry(section.variantId);
  const SectionIcon = SECTION_TYPE_ICON_MAP[sectionType] ?? LayoutTemplate;
  const label = entry?.label ?? sectionTypeLabels[sectionType] ?? sectionType;

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={cn(
        'group flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors',
        'hover:bg-accent',
        isSelected && 'bg-accent',
        isDragging && 'shadow-md bg-accent/80',
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="text-muted-foreground/50 group-hover:text-muted-foreground cursor-grab active:cursor-grabbing shrink-0"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <div className="flex items-center gap-2 flex-1 min-w-0">
        <SectionIcon className="h-4 w-4 text-muted-foreground shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium truncate">
            {label}
          </div>
          <div className="text-xs text-muted-foreground truncate">
            {section.variantId}
          </div>
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
        onClick={onDelete}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

export function SectionsPanel() {
  const rootOrder = useBuilderStore((state) => state.page.rootOrder);
  const nodes = useBuilderStore((state) => state.page.nodes);
  const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);
  const selectNode = useBuilderStore((state) => state.selectNode);
  const removeNode = useBuilderStore((state) => state.removeNode);
  const reorderRootSections = useBuilderStore((state) => state.reorderRootSections);

  const sections = React.useMemo(() => {
    return rootOrder
      .map((id) => nodes[id])
      .filter((node): node is SectionNode => node != null && isSectionNode(node));
  }, [rootOrder, nodes]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = React.useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const oldIndex = rootOrder.indexOf(String(active.id));
      const newIndex = rootOrder.indexOf(String(over.id));
      if (oldIndex === -1 || newIndex === -1) return;

      reorderRootSections(arrayMove(rootOrder, oldIndex, newIndex));
    },
    [rootOrder, reorderRootSections],
  );

  return (
    <div className="space-y-4">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={rootOrder}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-1">
            {sections.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm"><Trans>No sections yet</Trans></p>
                <p className="text-xs mt-1"><Trans>Add your first section to get started</Trans></p>
              </div>
            ) : (
              sections.map((section) => (
                <SortableSectionItem
                  key={section.id}
                  section={section}
                  isSelected={selectedNodeId === section.id}
                  onSelect={() => selectNode(section.id)}
                  onDelete={(e) => {
                    e.stopPropagation();
                    removeNode(section.id);
                  }}
                />
              ))
            )}
          </div>
        </SortableContext>
      </DndContext>

      {/*
      <SectionPickerPopover
        trigger={
          <Button variant="outline" className="w-full gap-2">
            <Plus className="h-4 w-4" />
            Add Section
          </Button>
        }
      />
      */}
    </div>
  );
}