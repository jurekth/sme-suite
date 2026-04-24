import { cn } from '../utils/cn';

export interface CardsAtomItem {
  eyebrow?: string;
  title: string;
  body?: string;
  href?: string;
  ctaLabel?: string;
}

export interface CardsAtomProps {
  items: CardsAtomItem[];
  columns?: '2' | '3' | '4';
  gap?: 'sm' | 'md' | 'lg';
  align?: 'left' | 'center';
  variant?: 'outline' | 'soft' | 'elevated';
  className?: string;
}

const GRID_CLASSES = {
  '2': 'grid-cols-1 md:grid-cols-2',
  '3': 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
  '4': 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
} as const;

const GAP_CLASSES = {
  sm: 'gap-4',
  md: 'gap-6',
  lg: 'gap-8',
} as const;

const ALIGN_CLASSES = {
  left: 'items-start text-left',
  center: 'items-center text-center',
} as const;

const CARD_CLASSES = {
  outline:
    'border border-white/80 bg-white/85 shadow-[0_1px_1px_rgba(15,23,42,0.04),0_20px_48px_rgba(15,23,42,0.08)] backdrop-blur',
  soft:
    'border border-transparent bg-neutral-50 shadow-[0_1px_1px_rgba(15,23,42,0.02),0_10px_30px_rgba(15,23,42,0.05)]',
  elevated:
    'border border-white/80 bg-white shadow-[0_1px_1px_rgba(15,23,42,0.05),0_24px_56px_rgba(15,23,42,0.1)]',
} as const;

export const CardsAtom: React.FC<CardsAtomProps> = ({
  items,
  columns = '3',
  gap = 'md',
  align = 'left',
  variant = 'elevated',
  className,
}) => {
  if (items.length === 0) {
    return null;
  }

  return (
    <div
      className={cn('grid w-full', GRID_CLASSES[columns], GAP_CLASSES[gap], className)}
      data-atom="cards"
      data-columns={columns}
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
