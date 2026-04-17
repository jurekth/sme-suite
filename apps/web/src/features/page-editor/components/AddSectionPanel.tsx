import * as React from 'react';
import { LayoutGrid, Plus, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  SECTION_CATALOG,
  createDefaultComponents,
  createSectionFromVariant,
} from '../lib/section-catalog';
import { useBuilderStore } from '../lib/store';

const ALL_SECTIONS_ID = '__all__';

export function AddSectionPanel() {
  const [selectedCategory, setSelectedCategory] = React.useState<string>(ALL_SECTIONS_ID);
  const [query, setQuery] = React.useState('');

  const handleAddSection = React.useCallback((variantId: string) => {
    const section = createSectionFromVariant(variantId);
    if (!section) return;

    const store = useBuilderStore.getState();
    const currentRootOrder = store.page.rootOrder;
    const effectiveIndex = currentRootOrder.length;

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
    setQuery('');
    setSelectedCategory(ALL_SECTIONS_ID);
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const categories = SECTION_CATALOG.filter((category) =>
    category.variants.some((variant) => variant.implemented)
  );

  const variants = categories
    .filter(
      (category) => selectedCategory === ALL_SECTIONS_ID || category.id === selectedCategory
    )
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
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search sections"
          className="h-9 rounded-xl border-border/60 pl-9"
        />
      </div>

      <div className="max-h-28 overflow-y-auto px-0.5">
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

      <div className="min-h-0 flex-1 overflow-y-auto">
        {variants.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 pb-1">
            {variants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                onClick={() => handleAddSection(variant.id)}
                className={cn(
                  'flex min-h-20 flex-col items-start justify-between rounded-2xl border px-3 py-3 text-left transition-colors',
                  'border-border/60 bg-background hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted/40 text-muted-foreground">
                  <Plus className="h-4 w-4" />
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
          <div className="rounded-2xl border border-dashed border-border/60 px-3 py-8 text-center text-sm text-muted-foreground">
            No matches
          </div>
        )}
      </div>
    </div>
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
          : 'border-border/60 bg-background text-muted-foreground hover:text-foreground'
      )}
    >
      {label}
    </button>
  );
}