import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Coordinate {
  lat: number;
  lng: number;
}

interface DeliveryMapItem {
  coordinates: Coordinate;
  customer_name: string;
  delivery_address: string;
  delivery_id: number;
  delivery_status: string;
  order_id: number;
}

interface DeliveryMapProps {
  deliveries: DeliveryMapItem[];
  onSelectDelivery: (deliveryId: number) => void;
  riderLocation: Coordinate | null;
  selectedDeliveryId: number | null;
}

const DEFAULT_CENTER: L.LatLngExpression = [7.0731, 125.6128];

function buildMarkerIcon(color: string, label: string, isSelected: boolean) {
  const size = isSelected ? 42 : 34;

  return L.divIcon({
    className: '',
    html: `
      <div style="
        align-items:center;
        background:${color};
        border:3px solid #ffffff;
        border-radius:9999px;
        box-shadow:${isSelected ? '0 0 0 4px rgba(236,72,153,0.18), 0 8px 20px rgba(15,23,42,0.24)' : '0 8px 18px rgba(15,23,42,0.18)'};
        color:#ffffff;
        display:flex;
        font-family:ui-sans-serif, system-ui, sans-serif;
        font-size:${isSelected ? 13 : 12}px;
        font-weight:700;
        height:${size}px;
        justify-content:center;
        width:${size}px;
      ">${label}</div>
    `,
    iconAnchor: [size / 2, size / 2],
    iconSize: [size, size],
  });
}

export function DeliveryMap({
  deliveries,
  onSelectDelivery,
  riderLocation,
  selectedDeliveryId,
}: DeliveryMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const riderLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const hasInitializedViewRef = useRef(false);
  const lastFocusedDeliveryIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) {
      return;
    }

    const map = L.map(mapContainerRef.current, {
      attributionControl: true,
      zoomControl: true,
    }).setView(DEFAULT_CENTER, 10);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    riderLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    setTimeout(() => {
      map.invalidateSize();
    }, 0);

    return () => {
      routeLayerRef.current = null;
      riderLayerRef.current = null;
      markersLayerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    mapRef.current?.invalidateSize();
  }, [deliveries.length, selectedDeliveryId]);

  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    const riderLayer = riderLayerRef.current;

    if (!map || !markersLayer || !riderLayer) {
      return;
    }

    markersLayer.clearLayers();
    riderLayer.clearLayers();

    if (routeLayerRef.current) {
      routeLayerRef.current.removeFrom(map);
      routeLayerRef.current = null;
    }

    const bounds = L.latLngBounds([]);
    const selectedDelivery = deliveries.find((delivery) => delivery.delivery_id === selectedDeliveryId) ?? null;

    for (const delivery of deliveries) {
      const isSelected = delivery.delivery_id === selectedDeliveryId;
      const marker = L.marker([delivery.coordinates.lat, delivery.coordinates.lng], {
        icon: buildMarkerIcon('#ec4899', String(delivery.order_id), isSelected),
      });

      marker.on('click', () => onSelectDelivery(delivery.delivery_id));
      marker.bindTooltip(
        `${delivery.customer_name} • Order #${delivery.order_id} • ${delivery.delivery_status}`,
        { direction: 'top', offset: [0, -16] }
      );
      marker.addTo(markersLayer);
      bounds.extend([delivery.coordinates.lat, delivery.coordinates.lng]);
    }

    if (riderLocation) {
      const riderMarker = L.marker([riderLocation.lat, riderLocation.lng], {
        icon: buildMarkerIcon('#10b981', 'You', true),
      });

      riderMarker.bindTooltip('Your current location', { direction: 'top', offset: [0, -16] });
      riderMarker.addTo(riderLayer);
      bounds.extend([riderLocation.lat, riderLocation.lng]);
    }

    if (selectedDelivery && riderLocation) {
      routeLayerRef.current = L.polyline(
        [
          [riderLocation.lat, riderLocation.lng],
          [selectedDelivery.coordinates.lat, selectedDelivery.coordinates.lng],
        ],
        {
          color: '#ec4899',
          dashArray: '10, 8',
          opacity: 0.8,
          weight: 4,
        }
      ).addTo(map);
    }

    if (!bounds.isValid()) {
      map.setView(DEFAULT_CENTER, 10);
      return;
    }

    if (!hasInitializedViewRef.current) {
      map.fitBounds(bounds.pad(0.25), { animate: false });
      hasInitializedViewRef.current = true;
      lastFocusedDeliveryIdRef.current = selectedDeliveryId;
      return;
    }

    if (selectedDelivery && lastFocusedDeliveryIdRef.current !== selectedDelivery.delivery_id) {
      map.fitBounds(bounds.pad(0.2), { animate: true });
      lastFocusedDeliveryIdRef.current = selectedDelivery.delivery_id;
    }
  }, [deliveries, onSelectDelivery, riderLocation, selectedDeliveryId]);

  return <div ref={mapContainerRef} className="h-[420px] w-full rounded-lg" />;
}
