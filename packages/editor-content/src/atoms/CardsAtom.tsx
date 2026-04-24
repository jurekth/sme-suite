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

const CARD_VARIANT_CLASSES = {
  outline: 'border border-theme-border/60 bg-theme-background',
  soft: 'border border-transparent bg-theme-muted/20',
  elevated: 'border border-theme-border/60 bg-theme-background shadow-sm',
} as const;

export const CardsAtom: React.FC<CardsAtomProps> = ({
  items,
  columns = '3',
  gap = 'md',
  align = 'left',
  variant = 'outline',
  className,
}) => {
  if (items.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        'grid w-full',
        GRID_CLASSES[columns],
        GAP_CLASSES[gap],
        className
      )}
      data-atom="cards"
      data-columns={columns}
      data-variant={variant}
    >
      {items.map((item, index) => (
        <article
          key={`${item.title}-${index}`}
          className={cn(
            'flex h-full flex-col gap-4 rounded-[calc(var(--radius-theme)*2)] p-6',
            CARD_VARIANT_CLASSES[variant],
            ALIGN_CLASSES[align]
          )}
        >
          <div className="space-y-3">
            {item.eyebrow ? (
              <p
                className="text-xs font-medium uppercase tracking-[0.18em] text-theme-muted-foreground"
                style={{ fontFamily: 'var(--font-theme-heading)' }}
              >
                {item.eyebrow}
              </p>
            ) : null}
            <h3
              className="text-xl font-medium leading-tight tracking-tight text-theme-foreground"
              style={{ fontFamily: 'var(--font-theme-heading)' }}
            >
              {item.title}
            </h3>
            {item.body ? (
              <p
                className="text-sm leading-6 text-theme-muted-foreground"
                style={{ fontFamily: 'var(--font-theme-body)' }}
              >
                {item.body}
              </p>
            ) : null}
          </div>

          {item.href || item.ctaLabel ? (
            <div
              className={cn(
                'mt-auto pt-2 text-sm font-medium text-theme-primary',
                align === 'center' && 'self-center'
              )}
              style={{ fontFamily: 'var(--font-theme-body)' }}
            >
              {item.href ? (
                <a href={item.href}>
                  {item.ctaLabel ?? 'Learn more'}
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
