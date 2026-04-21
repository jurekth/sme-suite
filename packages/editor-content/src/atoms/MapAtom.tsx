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
  sm: 'rounded-sm',
  md: 'rounded-[var(--xradius,var(--radius-theme,0.375rem))]',
  lg: 'rounded-lg',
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
  rounded = 'md',
  className,
}) => {
  return (
    <div
      className={cn(
        'overflow-hidden w-full bg-xmuted text-xmuted-foreground',
        ASPECT_CLASSES[aspectRatio],
        ROUNDED_CLASSES[rounded],
        className,
      )}
      data-atom="map"
      data-lat={lat}
      data-lng={lng}
      data-zoom={zoom}
    >
      <Suspense
        fallback={
          <div className="flex h-full min-h-32 w-full items-center justify-center text-sm text-xmuted-foreground">
            Loading map...
          </div>
        }
      >
        <LazyMapInner lat={lat} lng={lng} zoom={zoom} markers={markers} showZoomControl={showZoomControl} scrollWheelZoom={scrollWheelZoom} />
      </Suspense>
    </div>
  );
};

export default MapAtom;