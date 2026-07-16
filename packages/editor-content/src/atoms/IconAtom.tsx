import React from 'react';
import { cn } from '../utils/cn';
import {
  DEFAULT_ICON_NAME,
  getIconifySvgUrl,
  normalizeIconName,
} from './iconify';
import type { IconColor, IconSize } from './options';

export interface IconAtomProps {
  name: string;
  size?: IconSize;
  color?: IconColor;
  strokeWidth?: number;
  className?: string;
}

const SIZE_VALUES = {
  sm: { icon: 16, shell: 'size-9' },
  md: { icon: 20, shell: 'size-11' },
  lg: { icon: 24, shell: 'size-12' },
  xl: { icon: 32, shell: 'size-14' },
} satisfies Record<IconSize, { icon: number; shell: string }>;

const COLOR_CLASSES = {
  default: 'bg-theme-background text-theme-muted-foreground ring-1 ring-theme-border shadow-sm',
  muted: 'bg-theme-muted text-theme-muted-foreground',
  primary: 'bg-theme-accent text-theme-accent-foreground ring-1 ring-theme-border',
  secondary: 'bg-theme-foreground text-theme-background shadow-sm',
  accent: 'bg-theme-accent text-theme-accent-foreground ring-1 ring-theme-border',
} satisfies Record<IconColor, string>;

interface IconifySvgData {
  body: string;
  viewBox: string;
}

const iconDataCache = new Map<string, IconifySvgData>();
const iconDataRequests = new Map<string, Promise<IconifySvgData>>();

function extractSvgData(svgMarkup: string): IconifySvgData {
  const trimmedMarkup = svgMarkup.trim();
  const viewBoxMatch = trimmedMarkup.match(/viewBox="([^"]+)"/i);
  const bodyMatch = trimmedMarkup.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);

  return {
    body: bodyMatch?.[1]?.trim() ?? '',
    viewBox: viewBoxMatch?.[1] ?? '0 0 24 24',
  };
}

async function fetchIconData(name: string): Promise<IconifySvgData> {
  const normalizedName = normalizeIconName(name);
  const cached = iconDataCache.get(normalizedName);

  if (cached) {
    return cached;
  }

  const pendingRequest = iconDataRequests.get(normalizedName);
  if (pendingRequest) {
    return pendingRequest;
  }

  const request = fetch(getIconifySvgUrl(normalizedName))
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Failed to load icon "${normalizedName}"`);
      }

      const data = extractSvgData(await response.text());
      iconDataCache.set(normalizedName, data);
      return data;
    })
    .finally(() => {
      iconDataRequests.delete(normalizedName);
    });

  iconDataRequests.set(normalizedName, request);
  return request;
}

function applyStrokeWidth(body: string, strokeWidth: number): string {
  if (!body.includes('stroke-width=')) {
    return body;
  }

  return body.replace(/stroke-width="[^"]*"/g, `stroke-width="${strokeWidth}"`);
}

export const IconAtom: React.FC<IconAtomProps> = ({
  name,
  size = 'md',
  color = 'default',
  strokeWidth = 2,
  className,
}) => {
  const normalizedName = React.useMemo(() => normalizeIconName(name), [name]);
  const [iconData, setIconData] = React.useState<IconifySvgData | null>(
    () => iconDataCache.get(normalizedName) ?? null
  );
  const dimensions = SIZE_VALUES[size];

  React.useEffect(() => {
    let cancelled = false;

    setIconData(iconDataCache.get(normalizedName) ?? null);

    void fetchIconData(normalizedName)
      .then((data) => {
        if (!cancelled) {
          setIconData(data);
        }
      })
      .catch(async () => {
        if (normalizedName === DEFAULT_ICON_NAME) {
          return;
        }

        try {
          const fallbackData = await fetchIconData(DEFAULT_ICON_NAME);
          if (!cancelled) {
            setIconData(fallbackData);
          }
        } catch {
          if (!cancelled) {
            setIconData(null);
          }
        }
      });

    return () => {
      cancelled = true;
    };
  }, [normalizedName]);

  const viewBox = React.useMemo(() => iconData?.viewBox ?? '0 0 24 24', [iconData]);
  const svgBody = React.useMemo(() => {
    if (!iconData) {
      return '';
    }

    return applyStrokeWidth(iconData.body, strokeWidth);
  }, [iconData, strokeWidth]);

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-2xl',
        dimensions.shell,
        COLOR_CLASSES[color],
        className
      )}
      data-atom="icon"
      data-icon={normalizedName}
      data-size={size}
    >
      {iconData ? (
        <svg
          aria-hidden="true"
          className="block shrink-0"
          height={dimensions.icon}
          viewBox={viewBox}
          width={dimensions.icon}
          xmlns="http://www.w3.org/2000/svg"
          dangerouslySetInnerHTML={{ __html: svgBody }}
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            'block shrink-0 rounded-lg bg-current/15',
            size === 'sm' && 'h-4 w-4',
            size === 'md' && 'h-5 w-5',
            size === 'lg' && 'h-6 w-6',
            size === 'xl' && 'h-8 w-8'
          )}
        />
      )}
    </span>
  );
};

export default IconAtom;
