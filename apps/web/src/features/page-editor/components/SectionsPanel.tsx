/**
 * Sections Panel
 * 
 * Displays a list of all sections on the current page with:
 * - Section order visualization
 * - Click to select
 * - Delete button
 * - Add Section button at the bottom
 */

import * as React from 'react';
import { GripVertical, Trash2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useBuilderStore } from '../lib/store';
import { isSectionNode } from '../lib/types';
import { SECTION_CATALOG, getCategoryForVariant } from '../lib/section-catalog';
import { SectionPickerPopover } from './SectionPickerPopover';

export function SectionsPanel() {
  const rootOrder = useBuilderStore((state) => state.page.rootOrder);
  const nodes = useBuilderStore((state) => state.page.nodes);
  const selectedNodeId = useBuilderStore((state) => state.page.selectedNodeId);
  const selectNode = useBuilderStore((state) => state.selectNode);
  const removeNode = useBuilderStore((state) => state.removeNode);

  const sections = React.useMemo(() => {
    return rootOrder
      .map((id) => nodes[id])
      .filter((node) => node && isSectionNode(node));
  }, [rootOrder, nodes]);

  const handleSelectSection = (sectionId: string) => {
    selectNode(sectionId);
  };

  const handleDeleteSection = (e: React.MouseEvent, sectionId: string) => {
    e.stopPropagation();
    removeNode(sectionId);
  };

  return (
    <div className="space-y-4">
      {/* Section List */}
      <div className="space-y-1">
        {sections.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">No sections yet</p>
            <p className="text-xs mt-1">Add your first section to get started</p>
          </div>
        ) : (
          sections.map((section, index) => {
            if (!isSectionNode(section)) return null;
            
            const category = getCategoryForVariant(section.variantId);
            const CategoryIcon = category?.icon ?? SECTION_CATALOG[0].icon;
            const isSelected = selectedNodeId === section.id;

            return (
              <div
                key={section.id}
                onClick={() => handleSelectSection(section.id)}
                className={cn(
                  'group flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors',
                  'hover:bg-accent',
                  isSelected && 'bg-accent ring-1 ring-primary',
                  'animate-in fade-in slide-in-from-left-2 duration-300'
                )}
                style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'backwards' }}
              >
                {/* Drag Handle (visual only for now) */}
                <div className="text-muted-foreground/50 group-hover:text-muted-foreground cursor-grab">
                  <GripVertical className="h-4 w-4" />
                </div>

                {/* Section Info */}
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <CategoryIcon className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate capitalize">
                      {section.sectionType}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {section.variantId}
                    </div>
                  </div>
                </div>

                {/* Delete Button */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                  onClick={(e) => handleDeleteSection(e, section.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            );
          })
        )}
      </div>

      {/* Add Section Button */}
      <SectionPickerPopover
        trigger={
          <Button variant="outline" className="w-full gap-2">
            <Plus className="h-4 w-4" />
            Add Section
          </Button>
        }
      />
    </div>
  );
}
