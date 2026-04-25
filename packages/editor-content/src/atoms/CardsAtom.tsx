import { cn } from '../utils/cn';
import type {
  CardsAlign,
  CardsAtomColumnCount,
  CardsGap,
  CardsVariant,
} from './options';

export interface CardsAtomItem {
  eyebrow?: string;
  title: string;
  body?: string;
  href?: string;
  ctaLabel?: string;
}

export interface CardsAtomProps {
  items: CardsAtomItem[];
  columns?: CardsAtomColumnCount;
  /** @deprecated Use `columns` instead. */
  mobileColumns?: CardsAtomColumnCount;
  /** @deprecated Use `columns` instead. */
  tabletColumns?: CardsAtomColumnCount;
  /** @deprecated Use `columns` instead. */
  desktopColumns?: CardsAtomColumnCount;
  gap?: CardsGap;
  align?: CardsAlign;
  variant?: CardsVariant;
  className?: string;
}

const SINGLE_PROP_GRID_CLASSES = {
  '1': 'grid-cols-1',
  '2': 'grid-cols-1 md:grid-cols-2',
  '3': 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
  '4': 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
} satisfies Record<CardsAtomColumnCount, string>;

const BASE_GRID_CLASSES: Record<CardsAtomColumnCount, string> = {
  '1': 'grid-cols-1',
  '2': 'grid-cols-2',
  '3': 'grid-cols-3',
  '4': 'grid-cols-4',
};

const TABLET_GRID_CLASSES: Record<CardsAtomColumnCount, string> = {
  '1': 'md:grid-cols-1',
  '2': 'md:grid-cols-2',
  '3': 'md:grid-cols-3',
  '4': 'md:grid-cols-4',
};

const DESKTOP_GRID_CLASSES: Record<CardsAtomColumnCount, string> = {
  '1': 'lg:grid-cols-1',
  '2': 'lg:grid-cols-2',
  '3': 'lg:grid-cols-3',
  '4': 'lg:grid-cols-4',
};

const GAP_CLASSES = {
  sm: 'gap-4',
  md: 'gap-6',
  lg: 'gap-8',
} satisfies Record<CardsGap, string>;

const ALIGN_CLASSES = {
  left: 'items-start text-left',
  center: 'items-center text-center',
} satisfies Record<CardsAlign, string>;

const CARD_CLASSES = {
  outline:
    'border border-white/80 bg-white/85 shadow-[0_1px_1px_rgba(15,23,42,0.04),0_20px_48px_rgba(15,23,42,0.08)] backdrop-blur',
  soft:
    'border border-transparent bg-neutral-50 shadow-[0_1px_1px_rgba(15,23,42,0.02),0_10px_30px_rgba(15,23,42,0.05)]',
  elevated:
    'border border-white/80 bg-white shadow-[0_1px_1px_rgba(15,23,42,0.05),0_24px_56px_rgba(15,23,42,0.1)]',
} satisfies Record<CardsVariant, string>;

function getResponsiveColumns({
  columns,
  mobileColumns,
  tabletColumns,
  desktopColumns,
}: Pick<CardsAtomProps, 'columns' | 'mobileColumns' | 'tabletColumns' | 'desktopColumns'>) {
  const hasLegacyResponsiveColumns = Boolean(mobileColumns || tabletColumns || desktopColumns);

  if (!hasLegacyResponsiveColumns) {
    const resolvedColumns = columns ?? '3';
    return {
      gridClasses: SINGLE_PROP_GRID_CLASSES[resolvedColumns],
      mobile: '1',
      tablet: resolvedColumns === '1' ? '1' : '2',
      desktop: resolvedColumns,
    };
  }

  const resolvedDesktop = desktopColumns ?? tabletColumns ?? mobileColumns ?? columns ?? '3';
  const resolvedTablet =
    tabletColumns ??
    (resolvedDesktop === '1' ? '1' : '2');
  const resolvedMobile = mobileColumns ?? '1';

  return {
    gridClasses: cn(
      BASE_GRID_CLASSES[resolvedMobile],
      TABLET_GRID_CLASSES[resolvedTablet],
      DESKTOP_GRID_CLASSES[resolvedDesktop],
    ),
    mobile: resolvedMobile,
    tablet: resolvedTablet,
    desktop: resolvedDesktop,
  };
}

export const CardsAtom: React.FC<CardsAtomProps> = ({
  items,
  columns = '3',
  mobileColumns,
  tabletColumns,
  desktopColumns,
  gap = 'md',
  align = 'left',
  variant = 'elevated',
  className,
}) => {
  if (items.length === 0) {
    return null;
  }

  const responsiveColumns = getResponsiveColumns({
    columns,
    mobileColumns,
    tabletColumns,
    desktopColumns,
  });

  return (
    <div
      className={cn('grid w-full', responsiveColumns.gridClasses, GAP_CLASSES[gap], className)}
      data-atom="cards"
      data-columns={responsiveColumns.desktop}
      data-columns-mobile={responsiveColumns.mobile}
      data-columns-tablet={responsiveColumns.tablet}
      data-variant={variant}
    >
      {items.map((item, index) => (
        <article
          key={`${item.title}-${index}`}
          className={cn(
            'group relative flex h-full flex-col gap-6 overflow-hidden rounded-[30px] p-8 transition-transform duration-200 hover:-translate-y-1',
            ALIGN_CLASSES[align],
            CARD_CLASSES[variant]
          )}
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-8 top-0 h-24 rounded-full bg-gradient-to-b from-indigo-100/80 to-transparent blur-2xl"
          />

          <div className="relative z-10 space-y-4">
            {item.eyebrow ? (
              <span className="inline-flex rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-600">
                {item.eyebrow}
              </span>
            ) : null}

            <h3 className="text-2xl font-semibold leading-tight tracking-tight text-neutral-950">
              {item.title}
            </h3>

            {item.body ? (
              <p className="text-sm leading-6 text-neutral-600">
                {item.body}
              </p>
            ) : null}
          </div>

          {item.href || item.ctaLabel ? (
            <div
              className={cn(
                'relative z-10 mt-auto pt-2 text-sm font-semibold text-neutral-950',
                align === 'center' && 'self-center'
              )}
            >
              {item.href ? (
                <a href={item.href} className="inline-flex items-center gap-1.5 transition-colors hover:text-indigo-600">
                  {item.ctaLabel ?? 'Learn more'}
                  <span aria-hidden="true">→</span>
                </a>
              ) : (
                item.ctaLabel
              )}
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
};

export default CardsAtom;
