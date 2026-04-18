import React from 'react';
import { cn } from '../utils/cn';
import {
  DEFAULT_ICON_NAME,
  getIconifyJsonUrl,
  normalizeIconName,
} from './iconify';

export interface IconAtomProps {
  /** Icon name from Iconify, such as "lucide:arrow-right" */
  name: string;
  /** Size in pixels */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Color variant */
  color?: 'default' | 'muted' | 'primary' | 'secondary' | 'accent';
  /** Stroke width */
  strokeWidth?: number;
  /** Additional className */
  className?: string;
}

const SIZE_VALUES = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
} as const;

const COLOR_CLASSES = {
  default: 'text-theme-foreground',
  muted: 'text-theme-muted-foreground',
  primary: 'text-theme-primary',
  secondary: 'text-theme-secondary',
  accent: 'text-theme-accent',
} as const;

interface IconifyIconData {
  body: string;
  width?: number;
  height?: number;
  left?: number;
  top?: number;
}

const iconDataCache = new Map<string, IconifyIconData>();
const iconDataRequests = new Map<string, Promise<IconifyIconData>>();

async function fetchIconData(name: string): Promise<IconifyIconData> {
  const normalizedName = normalizeIconName(name);

  const cached = iconDataCache.get(normalizedName);
  if (cached) {
    return cached;
  }

  const pendingRequest = iconDataRequests.get(normalizedName);
  if (pendingRequest) {
    return pendingRequest;
  }

  const request = fetch(getIconifyJsonUrl(normalizedName))
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Failed to load icon "${normalizedName}"`);
      }

      const data = (await response.json()) as IconifyIconData;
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
  const [iconData, setIconData] = React.useState<IconifyIconData | null>(
    () => iconDataCache.get(normalizedName) ?? null
  );
  const pixelSize = SIZE_VALUES[size];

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

  const viewBox = React.useMemo(() => {
    if (!iconData) {
      return '0 0 24 24';
    }

    return `${iconData.left ?? 0} ${iconData.top ?? 0} ${iconData.width ?? 24} ${iconData.height ?? 24}`;
  }, [iconData]);

  const svgBody = React.useMemo(() => {
    if (!iconData) {
      return '';
    }

    return applyStrokeWidth(iconData.body, strokeWidth);
  }, [iconData, strokeWidth]);

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center',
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
          height={pixelSize}
          viewBox={viewBox}
          width={pixelSize}
          xmlns="http://www.w3.org/2000/svg"
          dangerouslySetInnerHTML={{ __html: svgBody }}
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            'block shrink-0 rounded-sm bg-current/15',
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
