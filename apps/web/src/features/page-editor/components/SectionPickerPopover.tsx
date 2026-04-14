import * as React from 'react';
import { LayoutGrid, Plus, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

import {
  SECTION_CATALOG,
  createDefaultComponents,
  createSectionFromVariant,
} from '../lib/section-catalog';
import { useBuilderStore } from '../lib/store';

const ALL_SECTIONS_ID = '__all__';

interface SectionPickerPopoverProps {
  trigger?: React.ReactNode;
  onSectionAdded?: (sectionId: string) => void;
  insertIndex?: number;
}

export function SectionPickerPopover({
  trigger,
  onSectionAdded,
  insertIndex,
}: SectionPickerPopoverProps) {
  const [open, setOpen] = React.useState(false);
  const [selectedCategory, setSelectedCategory] = React.useState<string>(ALL_SECTIONS_ID);
  const [query, setQuery] = React.useState('');

  React.useEffect(() => {
    if (!open) {
      setQuery('');
      setSelectedCategory(ALL_SECTIONS_ID);
    }
  }, [open]);

  const handleAddSection = React.useCallback((variantId: string) => {
    const section = createSectionFromVariant(variantId);
    if (!section) return;

    const store = useBuilderStore.getState();
    const currentRootOrder = store.page.rootOrder;
    const effectiveIndex =
      insertIndex !== undefined
        ? Math.min(Math.max(0, insertIndex), currentRootOrder.length)
        : currentRootOrder.length;

    const newRootOrder = [
      ...currentRootOrder.slice(0, effectiveIndex),
      section.id,
      ...currentRootOrder.slice(effectiveIndex),
    ];

    store.setPage(
      {
        ...store.page.nodes,
        [section.id]: section,
      },
      newRootOrder
    );

    const defaultComponents = createDefaultComponents(section.id, variantId);
    for (const component of defaultComponents) {
      store.addNode(section.id, component.slotName!, component);
    }

    store.selectNode(section.id);
    setOpen(false);
    onSectionAdded?.(section.id);
  }, [insertIndex, onSectionAdded]);

  const normalizedQuery = query.trim().toLowerCase();

  const categories = SECTION_CATALOG.filter((category) =>
    category.variants.some((variant) => variant.implemented)
  );

  const variants = categories
    .filter((category) => selectedCategory === ALL_SECTIONS_ID || category.id === selectedCategory)
    .flatMap((category) =>
      category.variants
        .filter((variant) => variant.implemented)
        .filter((variant) => {
          if (!normalizedQuery) return true;

          const haystack = `${category.name} ${variant.name} ${variant.id}`.toLowerCase();
          return haystack.includes(normalizedQuery);
        })
        .map((variant) => ({
          id: variant.id,
          name: variant.name,
          categoryName: category.name,
          categoryId: category.id,
        }))
    );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Add Section
          </Button>
        )}
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={8}
        className="w-[min(92vw,30rem)] overflow-hidden rounded-2xl border-theme-border/60 p-0 shadow-xl"
      >
        <div className="flex max-h-[min(78vh,40rem)] min-h-0 flex-col">
          <div className="shrink-0 space-y-3 border-b border-theme-border/50 p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search sections"
                className="h-9 rounded-xl border-theme-border/60 pl-9"
              />
            </div>

            <div className="max-h-24 overflow-y-auto px-1">
              <div className="flex flex-wrap gap-1.5 pb-1">
                <CategoryChip
                  label="All"
                  isSelected={selectedCategory === ALL_SECTIONS_ID}
                  onClick={() => setSelectedCategory(ALL_SECTIONS_ID)}
                />
                {categories.map((category) => (
                  <CategoryChip
                    key={category.id}
                    label={category.name}
                    isSelected={selectedCategory === category.id}
                    onClick={() => setSelectedCategory(category.id)}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {variants.length > 0 ? (
              <div className="grid grid-cols-2 gap-2 pb-1">
                {variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => handleAddSection(variant.id)}
                    className={cn(
                      'flex min-h-20 flex-col items-start justify-between rounded-2xl border px-3 py-3 text-left transition-colors',
                      'border-theme-border/60 bg-background hover:bg-accent hover:text-accent-foreground'
                    )}
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-theme-muted/40 text-muted-foreground">
                      <LayoutGrid className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{variant.name}</div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {variant.categoryName}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-theme-border/60 px-3 py-8 text-center text-sm text-muted-foreground">
                No matches
              </div>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function CategoryChip({
  label,
  isSelected,
  onClick,
}: {
  label: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
        isSelected
          ? 'border-foreground bg-foreground text-background'
          : 'border-theme-border/60 bg-background text-muted-foreground hover:text-foreground'
      )}
    >
      {label}
    </button>
  );
}
