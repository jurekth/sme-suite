import { cn } from '../utils/cn';
import { lazy, Suspense } from 'react';

export interface MapMarkerData {
  lat: number;
  lng: number;
  label?: string;
}

export interface MapAtomProps {
  lat: number;
  lng: number;
  zoom?: number;
  markers?: MapMarkerData[];
  showZoomControl?: boolean;
  scrollWheelZoom?: boolean;
  aspectRatio?: 'auto' | 'square' | '16/9' | '4/3';
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'full';
  className?: string;
}

const ASPECT_CLASSES = {
  auto: '',
  square: 'aspect-square',
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
} as const;

const ROUNDED_CLASSES = {
  none: 'rounded-none',
  sm: 'rounded-xl',
  md: 'rounded-2xl',
  lg: 'rounded-3xl',
  full: 'rounded-full',
} as const;

const LazyMapInner = lazy(() =>
  import('./map-inner').then((m) => ({ default: m.MapInner }))
);

export const MapAtom: React.FC<MapAtomProps> = ({
  lat,
  lng,
  zoom = 15,
  markers = [],
  showZoomControl = true,
  scrollWheelZoom = true,
  aspectRatio = '16/9',
  rounded = 'lg',
  className,
}) => {
  return (
    <div
      className={cn(
        'w-full overflow-hidden bg-white ring-1 ring-neutral-950/10 shadow-[0_1px_1px_rgba(15,23,42,0.04),0_18px_48px_rgba(15,23,42,0.08)]',
        ASPECT_CLASSES[aspectRatio],
        ROUNDED_CLASSES[rounded],
        className
      )}
      data-atom="map"
      data-lat={lat}
      data-lng={lng}
      data-zoom={zoom}
    >
      <Suspense
        fallback={
          <div className="flex h-full min-h-32 w-full items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 text-sm font-medium text-neutral-500">
            Loading map...
          </div>
        }
      >
        <LazyMapInner
          lat={lat}
          lng={lng}
          zoom={zoom}
          markers={markers}
          showZoomControl={showZoomControl}
          scrollWheelZoom={scrollWheelZoom}
        />
      </Suspense>
    </div>
  );
};

export default MapAtom;
