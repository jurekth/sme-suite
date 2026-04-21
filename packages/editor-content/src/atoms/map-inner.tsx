import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import type { MapMarkerData } from './MapAtom';

import L from 'leaflet';

const ICON_BASE = 'https://unpkg.com/leaflet@1.9.4/dist/images';
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: `${ICON_BASE}/marker-icon-2x.png`,
  iconUrl: `${ICON_BASE}/marker-icon.png`,
  shadowUrl: `${ICON_BASE}/marker-shadow.png`,
});

export interface MapInnerProps {
  lat: number;
  lng: number;
  zoom: number;
  markers: MapMarkerData[];
  showZoomControl: boolean;
  scrollWheelZoom: boolean;
}

function ZoomControl({ position }: { position: 'topleft' | 'topright' | 'bottomleft' | 'bottomright' }) {
  const map = useMap();

  const handleZoomIn = () => map.zoomIn();
  const handleZoomOut = () => map.zoomOut();

  return (
    <div className={`leaflet-control-container`}>
      <div
        className={`absolute z-[1000] flex flex-col gap-0.5 ${
          position === 'topleft' ? 'top-2 left-2' :
          position === 'topright' ? 'top-2 right-2' :
          position === 'bottomleft' ? 'bottom-2 left-2' :
          'bottom-2 right-2'
        }`}
      >
        <button
          onClick={handleZoomIn}
          className="flex h-8 w-8 items-center justify-center rounded-t-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 active:bg-gray-200 shadow-md"
          aria-label="Zoom in"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
        </button>
        <button
          onClick={handleZoomOut}
          className="flex h-8 w-8 items-center justify-center rounded-b-md border border-t-0 border-gray-300 bg-white text-gray-700 hover:bg-gray-100 active:bg-gray-200 shadow-md"
          aria-label="Zoom out"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /></svg>
        </button>
      </div>
    </div>
  );
}

export const MapInner: React.FC<MapInnerProps> = ({ lat, lng, zoom, markers, showZoomControl, scrollWheelZoom }) => {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={zoom}
      scrollWheelZoom={scrollWheelZoom}
      zoomControl={false}
      style={{ height: '100%', width: '100%', minHeight: '200px' }}
      attributionControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {showZoomControl && <ZoomControl position="topleft" />}
      {markers.map((marker, idx) => (
        <Marker key={idx} position={[marker.lat, marker.lng]}>
          {marker.label && <Popup>{marker.label}</Popup>}
        </Marker>
      ))}
    </MapContainer>
  );
};

export default MapInner;