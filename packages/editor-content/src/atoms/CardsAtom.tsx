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
  outline: 'bg-white ring-1 ring-gray-900/10',
  soft: 'bg-gray-50 ring-1 ring-gray-900/5',
  elevated: 'bg-white shadow-sm ring-1 ring-gray-900/10',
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
      className={cn('grid w-full', GRID_CLASSES[columns], GAP_CLASSES[gap], className)}
      data-atom="cards"
      data-columns={columns}
      data-variant={variant}
    >
      {items.map((item, index) => (
        <article
          key={`${item.title}-${index}`}
          className={cn(
            'flex h-full flex-col gap-4 rounded-3xl p-8',
            ALIGN_CLASSES[align],
            CARD_CLASSES[variant]
          )}
        >
          <div className="space-y-3">
            {item.eyebrow ? (
              <p className="text-sm/6 font-semibold text-indigo-600">
                {item.eyebrow}
              </p>
            ) : null}

            <h3 className="text-2xl font-semibold tracking-tight text-gray-900">
              {item.title}
            </h3>

            {item.body ? (
              <p className="text-base/7 text-gray-600">
                {item.body}
              </p>
            ) : null}
          </div>

          {item.href || item.ctaLabel ? (
            <div
              className={cn(
                'mt-auto pt-2 text-sm font-semibold text-gray-900',
                align === 'center' && 'self-center'
              )}
            >
              {item.href ? (
                <a href={item.href} className="transition-colors hover:text-indigo-600">
                  {item.ctaLabel ?? 'Learn more'} <span aria-hidden="true">→</span>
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
