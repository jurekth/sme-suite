/**
 * Section Picker Dialog
 * 
 * A dialog for selecting and adding new sections to the page.
 * Features:
 * - Category-based organization
 * - Variant previews with descriptions
 * - Visual indication of implemented vs coming soon
 * - Direct integration with store to add sections
 */

import * as React from 'react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Plus, Check, Lock } from 'lucide-react';

import {
  SECTION_CATALOG,
  createSectionFromVariant,
  createDefaultComponents,
  type SectionCategoryCatalog,
  type SectionVariantCatalog,
} from '../lib/section-catalog';
import { useBuilderStore } from '../lib/store';

// =============================================================================
// TYPES
// =============================================================================

interface SectionPickerDialogProps {
  /** Optional trigger element. If not provided, uses default button */
  trigger?: React.ReactNode;
  /** Optional callback after section is added */
  onSectionAdded?: (sectionId: string) => void;
  /** Index at which to insert the new section (defaults to end) */
  insertIndex?: number;
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function SectionPickerDialog({ 
  trigger, 
  onSectionAdded,
  insertIndex,
}: SectionPickerDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);
  
  // Reset selection when dialog opens
  React.useEffect(() => {
    if (open) {
      setSelectedCategory(null);
    }
  }, [open]);

  const handleAddSection = React.useCallback((variantId: string) => {
    const section = createSectionFromVariant(variantId);
    if (!section) return;

    const store = useBuilderStore.getState();
    const currentRootOrder = store.page.rootOrder;
    
    // Determine where to insert the section
    const effectiveIndex = insertIndex !== undefined 
      ? Math.min(Math.max(0, insertIndex), currentRootOrder.length)
      : currentRootOrder.length;
    
    // Create the new root order with section at the correct position
    const newRootOrder = [
      ...currentRootOrder.slice(0, effectiveIndex),
      section.id,
      ...currentRootOrder.slice(effectiveIndex),
    ];
    
    // Add the section to nodes and rootOrder
    store.setPage(
      {
        ...store.page.nodes,
        [section.id]: section,
      },
      newRootOrder
    );

    // Create and add default components for the section
    const defaultComponents = createDefaultComponents(section.id, variantId);
    for (const component of defaultComponents) {
      store.addNode(section.id, component.slotName!, component);
    }

    // Select the new section
    store.selectNode(section.id);

    // Close dialog and notify
    setOpen(false);
    onSectionAdded?.(section.id);
  }, [onSectionAdded, insertIndex]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Add Section
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="max-w-3xl min-w-3xl max-h-[85vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <DialogTitle>Add Section</DialogTitle>
          <DialogDescription>
            Choose a section type to add to your page
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-1 min-h-0">
          {/* Category Sidebar */}
          <div className="w-48 border-r bg-muted/30 p-2">
            <nav className="flex flex-col gap-1">
              {SECTION_CATALOG.map((category) => (
                <CategoryButton
                  key={category.id}
                  category={category}
                  isSelected={selectedCategory === category.id}
                  onClick={() => setSelectedCategory(category.id)}
                />
              ))}
            </nav>
          </div>

          {/* Variant Grid */}
          <ScrollArea className="flex-1">
            <div className="p-6">
              {selectedCategory ? (
                <VariantGrid
                  category={SECTION_CATALOG.find(c => c.id === selectedCategory)!}
                  onSelect={handleAddSection}
                />
              ) : (
                <AllCategoriesView
                  onSelectCategory={setSelectedCategory}
                  onSelectVariant={handleAddSection}
                />
              )}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

interface CategoryButtonProps {
  category: SectionCategoryCatalog;
  isSelected: boolean;
  onClick: () => void;
}

function CategoryButton({ category, isSelected, onClick }: CategoryButtonProps) {
  const Icon = category.icon;
  const implementedCount = category.variants.filter(v => v.implemented).length;
  const totalCount = category.variants.length;

  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 w-full px-3 py-2 rounded-md text-left text-sm transition-colors',
        'hover:bg-accent hover:text-accent-foreground',
        isSelected && 'bg-accent text-accent-foreground font-medium'
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="truncate">{category.name}</div>
        <div className="text-xs text-muted-foreground">
          {implementedCount}/{totalCount} available
        </div>
      </div>
    </button>
  );
}

interface VariantGridProps {
  category: SectionCategoryCatalog;
  onSelect: (variantId: string) => void;
}

function VariantGrid({ category, onSelect }: VariantGridProps) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <category.icon className="h-5 w-5" />
          {category.name}
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          {category.description}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {category.variants.map((variant) => (
          <VariantCard
            key={variant.id}
            variant={variant}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

interface VariantCardProps {
  variant: SectionVariantCatalog;
  onSelect: (variantId: string) => void;
}

function VariantCard({ variant, onSelect }: VariantCardProps) {
  const isImplemented = variant.implemented;

  return (
    <button
      onClick={() => isImplemented && onSelect(variant.id)}
      disabled={!isImplemented}
      className={cn(
        'group relative flex flex-col rounded-lg border bg-card text-left transition-all',
        'hover:shadow-md hover:border-primary/50',
        !isImplemented && 'opacity-60 cursor-not-allowed hover:shadow-none hover:border-border'
      )}
    >
      {/* Preview Area */}
      <div className="relative aspect-[16/9] bg-muted rounded-t-lg overflow-hidden">
        {variant.thumbnail ? (
          <img
            src={variant.thumbnail}
            alt={variant.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-4xl text-muted-foreground/30">
              {variant.name.charAt(0)}
            </div>
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-2 right-2">
          {isImplemented ? (
            <Badge variant="secondary" className="gap-1 bg-green-500/10 text-green-600 border-green-500/20">
              <Check className="h-3 w-3" />
              Available
            </Badge>
          ) : (
            <Badge variant="secondary" className="gap-1">
              <Lock className="h-3 w-3" />
              Coming Soon
            </Badge>
          )}
        </div>

        {/* Hover Overlay */}
        {isImplemented && (
          <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="bg-primary text-primary-foreground px-3 py-1.5 rounded-md text-sm font-medium shadow-lg">
              Add to Page
            </div>
          </div>
        )}
      </div>

      {/* Info Area */}
      <div className="p-3">
        <h4 className="font-medium text-sm">{variant.name}</h4>
        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
          {variant.description}
        </p>
      </div>
    </button>
  );
}

interface AllCategoriesViewProps {
  onSelectCategory: (categoryId: string) => void;
  onSelectVariant: (variantId: string) => void;
}

function AllCategoriesView({ onSelectCategory, onSelectVariant }: AllCategoriesViewProps) {
  return (
    <div className="space-y-8">
      <div className="text-center py-4">
        <h3 className="font-semibold text-lg">Choose a Section Type</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Select a category from the left or browse all sections below
        </p>
      </div>

      {SECTION_CATALOG.map((category) => (
        <div key={category.id} className="space-y-3">
          <button
            onClick={() => onSelectCategory(category.id)}
            className="flex items-center gap-2 text-left group"
          >
            <category.icon className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
            <h3 className="font-semibold group-hover:text-primary transition-colors">
              {category.name}
            </h3>
            <span className="text-xs text-muted-foreground">
              ({category.variants.filter(v => v.implemented).length} available)
            </span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            {category.variants.slice(0, 2).map((variant) => (
              <VariantCard
                key={variant.id}
                variant={variant}
                onSelect={onSelectVariant}
              />
            ))}
          </div>

          {category.variants.length > 2 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSelectCategory(category.id)}
              className="text-muted-foreground"
            >
              View all {category.variants.length} variants →
            </Button>
          )}
        </div>
      ))}
    </div>
  );
}
