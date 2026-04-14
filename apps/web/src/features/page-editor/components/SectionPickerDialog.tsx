/**
 * Section Picker Dialog
 *
 * A modern section library for adding new sections to the page.
 * Features:
 * - Search across categories and variants
 * - Sidebar navigation by section family
 * - Rich visual previews for each variant
 * - Direct integration with the builder store
 */

import * as React from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, LayoutGrid, Lock, Plus, Search } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

import {
  SECTION_CATALOG,
  createDefaultComponents,
  createSectionFromVariant,
  type SectionCategoryCatalog,
  type SectionVariantCatalog,
} from '../lib/section-catalog';
import { useBuilderStore } from '../lib/store';

const ALL_SECTIONS_ID = '__all__';

interface SectionPickerDialogProps {
  trigger?: React.ReactNode;
  onSectionAdded?: (sectionId: string) => void;
  insertIndex?: number;
}

export function SectionPickerDialog({
  trigger,
  onSectionAdded,
  insertIndex,
}: SectionPickerDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [selectedCategory, setSelectedCategory] = React.useState<string>(ALL_SECTIONS_ID);
  const [query, setQuery] = React.useState('');

  React.useEffect(() => {
    if (open) {
      setSelectedCategory(ALL_SECTIONS_ID);
      setQuery('');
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
  const totalImplemented = SECTION_CATALOG.reduce(
    (sum, category) => sum + category.variants.filter((variant) => variant.implemented).length,
    0
  );
  const implementedCategoryCount = SECTION_CATALOG.filter((category) =>
    category.variants.some((variant) => variant.implemented)
  ).length;

  const visibleCategories = SECTION_CATALOG
    .filter((category) => selectedCategory === ALL_SECTIONS_ID || category.id === selectedCategory)
    .map((category) => ({
      ...category,
      variants: category.variants.filter((variant) => matchesSectionQuery(category, variant, normalizedQuery)),
    }))
    .filter((category) => category.variants.length > 0);

  const activeCategory =
    selectedCategory === ALL_SECTIONS_ID
      ? null
      : SECTION_CATALOG.find((category) => category.id === selectedCategory) ?? null;

  const resultCount = visibleCategories.reduce((sum, category) => sum + category.variants.length, 0);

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

      <DialogContent className="max-w-[1120px] overflow-hidden border-theme-border/60 bg-background p-0 shadow-[0_32px_80px_rgba(15,23,42,0.14)]">
        <div className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-linear-to-br from-theme-muted/60 via-background to-theme-muted/20" />

          <DialogHeader className="relative border-b border-theme-border/50 px-6 pb-6 pt-6 lg:px-8">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl space-y-2">
                  <DialogTitle className="text-2xl font-semibold tracking-tight">
                    Add Section
                  </DialogTitle>
                  <DialogDescription className="text-sm leading-6 text-muted-foreground">
                    Browse {totalImplemented} section types across {implementedCategoryCount} categories,
                    including pricing, FAQ, gallery, contact, timeline, newsletter, video, and comparison layouts.
                  </DialogDescription>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:flex">
                  <StatPill label="Sections" value={String(totalImplemented)} />
                  <StatPill label="Categories" value={String(implementedCategoryCount)} />
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search sections, layouts, or use cases"
                    className="h-11 rounded-full border-theme-border/60 bg-background/90 pl-10 shadow-sm"
                  />
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="secondary" className="rounded-full border-theme-border/50 bg-theme-muted/40 px-3 py-1 font-medium text-[11px]">
                    {resultCount} results
                  </Badge>
                  {activeCategory ? <span>{activeCategory.name}</span> : <span>All categories</span>}
                </div>
              </div>
            </div>
          </DialogHeader>

          <div className="grid min-h-[620px] md:grid-cols-[248px_minmax(0,1fr)]">
            <aside className="border-r border-theme-border/50 bg-theme-muted/10 px-3 py-3 lg:px-4 lg:py-4">
              <ScrollArea className="h-[620px]">
                <div className="space-y-1.5 pr-2">
                  <CategoryButton
                    icon={LayoutGrid}
                    label="All Sections"
                    description="Every available layout"
                    count={totalImplemented}
                    isSelected={selectedCategory === ALL_SECTIONS_ID}
                    onClick={() => setSelectedCategory(ALL_SECTIONS_ID)}
                  />

                  {SECTION_CATALOG.map((category) => (
                    <CategoryButton
                      key={category.id}
                      icon={category.icon}
                      label={category.name}
                      description={category.description}
                      count={category.variants.filter((variant) => variant.implemented).length}
                      isSelected={selectedCategory === category.id}
                      onClick={() => setSelectedCategory(category.id)}
                    />
                  ))}
                </div>
              </ScrollArea>
            </aside>

            <ScrollArea className="h-[620px]">
              <div className="space-y-10 p-5 lg:p-8">
                {visibleCategories.length > 0 ? (
                  visibleCategories.map((category) => (
                    <CategorySection
                      key={category.id}
                      category={category}
                      onSelect={handleAddSection}
                    />
                  ))
                ) : (
                  <EmptyResults
                    query={query}
                    onReset={() => {
                      setQuery('');
                      setSelectedCategory(ALL_SECTIONS_ID);
                    }}
                  />
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface CategoryButtonProps {
  icon: LucideIcon;
  label: string;
  description: string;
  count: number;
  isSelected: boolean;
  onClick: () => void;
}

function CategoryButton({
  icon: Icon,
  label,
  description,
  count,
  isSelected,
  onClick,
}: CategoryButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full rounded-2xl border px-3 py-3 text-left transition-all',
        isSelected
          ? 'border-theme-border bg-background shadow-sm'
          : 'border-transparent bg-transparent hover:border-theme-border/50 hover:bg-background/60'
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
            isSelected
              ? 'border-theme-border bg-theme-muted/40 text-foreground'
              : 'border-theme-border/40 bg-background text-muted-foreground'
          )}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <span className="truncate text-sm font-medium text-foreground">{label}</span>
            <span className="rounded-full bg-theme-muted/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {count}
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
    </button>
  );
}

function CategorySection({
  category,
  onSelect,
}: {
  category: SectionCategoryCatalog;
  onSelect: (variantId: string) => void;
}) {
  const implementedCount = category.variants.filter((variant) => variant.implemented).length;

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 border-b border-theme-border/50 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-theme-border/60 bg-theme-muted/30">
            <category.icon className="h-5 w-5 text-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold tracking-tight text-foreground">{category.name}</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{category.description}</p>
          </div>
        </div>

        <Badge variant="secondary" className="w-fit rounded-full border-theme-border/50 bg-theme-muted/40 px-3 py-1 text-[11px] font-medium text-muted-foreground">
          {implementedCount} available
        </Badge>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {category.variants.map((variant) => (
          <VariantCard
            key={variant.id}
            variant={variant}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
}

function VariantCard({
  variant,
  onSelect,
}: {
  variant: SectionVariantCatalog;
  onSelect: (variantId: string) => void;
}) {
  const isImplemented = variant.implemented;

  return (
    <button
      type="button"
      disabled={!isImplemented}
      onClick={() => isImplemented && onSelect(variant.id)}
      className={cn(
        'group relative overflow-hidden rounded-[28px] border p-3 text-left transition-all',
        isImplemented
          ? 'border-theme-border/60 bg-background shadow-sm hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_16px_40px_rgba(15,23,42,0.08)]'
          : 'cursor-not-allowed border-theme-border/40 bg-theme-muted/20 opacity-60'
      )}
    >
      <div className="relative overflow-hidden rounded-[22px] border border-theme-border/50 bg-linear-to-br from-theme-muted/40 via-background to-theme-muted/10 p-4">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(15,23,42,0.08),transparent_35%)] opacity-70" />

        <div className="relative">
          <VariantPreview variantId={variant.id} />
        </div>

        <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
          {isImplemented ? (
            <span className="rounded-full border border-theme-border/50 bg-background/90 px-2.5 py-1 text-[11px] font-medium text-muted-foreground shadow-sm">
              Ready
            </span>
          ) : (
            <span className="rounded-full border border-theme-border/50 bg-background/90 px-2.5 py-1 text-[11px] font-medium text-muted-foreground shadow-sm">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3 w-3" />
                Soon
              </span>
            </span>
          )}
        </div>
      </div>

      <div className="flex items-start justify-between gap-4 px-1 pb-1 pt-4">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-foreground">{variant.name}</h4>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{variant.description}</p>
        </div>

        <div
          className={cn(
            'mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition-all',
            isImplemented
              ? 'border-theme-border/60 bg-theme-muted/30 text-foreground group-hover:border-foreground/20 group-hover:bg-foreground group-hover:text-background'
              : 'border-theme-border/50 bg-background text-muted-foreground'
          )}
        >
          {isImplemented ? 'Add' : 'Locked'}
          {isImplemented ? <ArrowRight className="h-3.5 w-3.5" /> : null}
        </div>
      </div>
    </button>
  );
}

function VariantPreview({ variantId }: { variantId: string }) {
  if (variantId.startsWith('navbar')) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-2xl border border-theme-border/50 bg-background/80 px-3 py-2">
          <PreviewBar className="h-2.5 w-16" />
          <div className="flex gap-2">
            <PreviewBar className="h-2.5 w-8" />
            <PreviewBar className="h-2.5 w-8" />
            <PreviewBar className="h-2.5 w-12" />
          </div>
        </div>
        <PreviewCanvas />
      </div>
    );
  }

  if (variantId.startsWith('hero')) {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <PreviewPill className="w-16" />
          <PreviewBar className="h-4 w-3/4" />
          <PreviewBar className="h-3 w-full" />
          <PreviewBar className="h-3 w-2/3" />
        </div>
        <div className="flex gap-2">
          <PreviewPill className="w-20" />
          <PreviewPill className="w-16 bg-background" />
        </div>
        {variantId === 'hero-split' || variantId === 'hero-background' ? (
          <PreviewCanvas className="h-24" />
        ) : null}
      </div>
    );
  }

  if (variantId.startsWith('features') || variantId.startsWith('team') || variantId.startsWith('pricing')) {
    return (
      <div className="space-y-4">
        <PreviewHeader />
        <div className="grid grid-cols-3 gap-3">
          <PreviewCard />
          <PreviewCard />
          <PreviewCard />
        </div>
      </div>
    );
  }

  if (variantId.startsWith('bento')) {
    return (
      <div className="space-y-4">
        <PreviewHeader />
        <div className="grid grid-cols-3 gap-3">
          <PreviewTile className="col-span-2 h-18" />
          <PreviewTile className="h-18" />
          <PreviewTile className="h-14" />
          <PreviewTile className="h-14" />
          <PreviewTile className="col-span-2 h-14" />
        </div>
      </div>
    );
  }

  if (variantId.startsWith('gallery') || variantId.startsWith('logos')) {
    return (
      <div className="space-y-4">
        <PreviewHeader />
        <div className="grid grid-cols-3 gap-2.5">
          <PreviewCanvas className="h-14" />
          <PreviewCanvas className="h-14" />
          <PreviewCanvas className="h-14" />
        </div>
      </div>
    );
  }

  if (variantId.startsWith('faq')) {
    return (
      <div className="space-y-4">
        <PreviewHeader />
        <div className="space-y-2 rounded-2xl border border-theme-border/50 bg-background/80 p-3">
          <PreviewAccordionRow />
          <PreviewAccordionRow />
          <PreviewAccordionRow />
        </div>
      </div>
    );
  }

  if (variantId.startsWith('contact')) {
    return (
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2 rounded-2xl border border-theme-border/50 bg-background/80 p-3">
          <PreviewBar className="h-3.5 w-3/4" />
          <PreviewBar className="h-2.5 w-full" />
          <PreviewBar className="h-2.5 w-2/3" />
        </div>
        <div className="space-y-2 rounded-2xl border border-theme-border/50 bg-background/80 p-3">
          <PreviewInput />
          <PreviewInput />
          <PreviewPill className="w-20" />
        </div>
      </div>
    );
  }

  if (variantId.startsWith('timeline')) {
    return (
      <div className="space-y-4">
        <PreviewHeader />
        <div className="relative space-y-3 pl-5 before:absolute before:left-1.5 before:top-1 before:bottom-1 before:w-px before:bg-theme-border">
          <PreviewTimelineItem />
          <PreviewTimelineItem />
          <PreviewTimelineItem />
        </div>
      </div>
    );
  }

  if (variantId.startsWith('newsletter')) {
    return (
      <div className="space-y-4 rounded-2xl border border-theme-border/50 bg-background/80 p-4">
        <div className="space-y-2 text-center">
          <PreviewBar className="mx-auto h-3.5 w-1/2" />
          <PreviewBar className="mx-auto h-2.5 w-3/4" />
        </div>
        <div className="flex gap-2">
          <PreviewInput className="flex-1" />
          <PreviewPill className="w-20 shrink-0" />
        </div>
      </div>
    );
  }

  if (variantId.startsWith('video')) {
    return (
      <div className="space-y-4">
        <PreviewHeader />
        <div className="flex h-28 items-center justify-center rounded-2xl border border-theme-border/50 bg-background/80">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-theme-border/60 bg-theme-muted/40">
            <div className="ml-0.5 h-0 w-0 border-y-[7px] border-y-transparent border-l-[11px] border-l-foreground/60" />
          </div>
        </div>
      </div>
    );
  }

  if (variantId.startsWith('comparison')) {
    return (
      <div className="space-y-4">
        <PreviewHeader />
        <div className="overflow-hidden rounded-2xl border border-theme-border/50 bg-background/80">
          <div className="grid grid-cols-4 gap-px bg-theme-border/50">
            <PreviewTableCell className="h-8 bg-theme-muted/40" />
            <PreviewTableCell className="h-8 bg-theme-muted/40" />
            <PreviewTableCell className="h-8 bg-theme-muted/40" />
            <PreviewTableCell className="h-8 bg-theme-muted/40" />
            <PreviewTableCell />
            <PreviewTableCell />
            <PreviewTableCell />
            <PreviewTableCell />
            <PreviewTableCell />
            <PreviewTableCell />
            <PreviewTableCell />
            <PreviewTableCell />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PreviewHeader />
      <PreviewCanvas className="h-24" />
    </div>
  );
}

function EmptyResults({
  query,
  onReset,
}: {
  query: string;
  onReset: () => void;
}) {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-[28px] border border-dashed border-theme-border/60 bg-theme-muted/10 px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-theme-border/60 bg-background">
        <Search className="h-5 w-5 text-muted-foreground" />
      </div>
      <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">No matching sections</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {query
          ? `No section variants matched “${query}”. Try a broader term or reset the filters.`
          : 'No section variants are available for this filter.'}
      </p>
      <Button variant="outline" className="mt-5 rounded-full" onClick={onReset}>
        Reset Filters
      </Button>
    </div>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-theme-border/60 bg-background/85 px-4 py-3 shadow-sm">
      <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-lg font-semibold tracking-tight text-foreground">{value}</div>
    </div>
  );
}

function PreviewHeader() {
  return (
    <div className="space-y-2">
      <PreviewPill className="w-14" />
      <PreviewBar className="h-4 w-2/3" />
      <PreviewBar className="h-3 w-1/2" />
    </div>
  );
}

function PreviewCard() {
  return (
    <div className="space-y-2 rounded-2xl border border-theme-border/50 bg-background/85 p-3">
      <PreviewCanvas className="h-10" />
      <PreviewBar className="h-3 w-4/5" />
      <PreviewBar className="h-2.5 w-2/3" />
    </div>
  );
}

function PreviewAccordionRow() {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-theme-border/50 pb-2 last:border-b-0 last:pb-0">
      <PreviewBar className="h-2.5 w-3/4" />
      <PreviewPill className="h-6 w-6 rounded-full px-0" />
    </div>
  );
}

function PreviewTimelineItem() {
  return (
    <div className="relative space-y-1">
      <span className="absolute -left-[18px] top-1 h-2.5 w-2.5 rounded-full bg-foreground/25" />
      <PreviewBar className="h-3 w-1/3" />
      <PreviewBar className="h-2.5 w-3/4" />
    </div>
  );
}

function PreviewInput({ className }: { className?: string }) {
  return <div className={cn('h-9 rounded-full border border-theme-border/60 bg-theme-muted/30', className)} />;
}

function PreviewTableCell({ className }: { className?: string }) {
  return <div className={cn('h-7 bg-background', className)} />;
}

function PreviewCanvas({ className }: { className?: string }) {
  return <div className={cn('rounded-2xl border border-theme-border/50 bg-background/80', className)} />;
}

function PreviewTile({ className }: { className?: string }) {
  return <div className={cn('rounded-2xl border border-theme-border/50 bg-background/80', className)} />;
}

function PreviewBar({ className }: { className?: string }) {
  return <div className={cn('rounded-full bg-foreground/10', className)} />;
}

function PreviewPill({ className }: { className?: string }) {
  return <div className={cn('h-7 rounded-full border border-theme-border/60 bg-theme-muted/35 px-3', className)} />;
}

function matchesSectionQuery(
  category: SectionCategoryCatalog,
  variant: SectionVariantCatalog,
  query: string
) {
  if (!query) return true;

  const haystack = [
    category.name,
    category.description,
    variant.name,
    variant.description,
    variant.id,
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(query);
}
