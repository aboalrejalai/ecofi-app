"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { Site } from "@/data/sites";
import { severityColor } from "@/lib/ecofi";

export const MAP_CENTER: [number, number] = [23.75, 53.15];
const MAP_BOUNDS = L.latLngBounds([22.9, 51.6], [24.6, 54.3]);

function markerIcon(site: Site, selected: boolean) {
  const color = severityColor(site.severity);
  const ring = site.severity >= 70 ? `<span class="ring" style="background:${color}"></span>` : "";
  return L.divIcon({
    className: "",
    html: `<div class="ecofi-marker${selected ? " selected" : ""}">${ring}<span class="dot" style="background:${color}"></span></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    tooltipAnchor: [0, -12],
  });
}

function FlyTo({ site }: { site: Site | undefined }) {
  const map = useMap();
  useEffect(() => {
    if (site) map.flyTo([site.lat, site.lng], 10, { duration: 1.1 });
  }, [map, site]);
  return null;
}

export default function MapView({
  sites,
  selectedId,
  onSelect,
  className = "",
}: {
  sites: Site[];
  selectedId?: string;
  onSelect: (id: string) => void;
  className?: string;
}) {
  const selected = useMemo(() => sites.find((s) => s.id === selectedId), [sites, selectedId]);
  return (
    <MapContainer
      center={MAP_CENTER}
      zoom={8}
      minZoom={7}
      maxZoom={16}
      maxBounds={MAP_BOUNDS.pad(0.35)}
      scrollWheelZoom
      className={`ecofi-map h-full w-full ${className}`}
    >
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        attribution="Imagery © Esri"
        maxZoom={18}
      />
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
        maxZoom={18}
        opacity={0.9}
      />
      {sites.map((s) => (
        <Marker
          key={s.id}
          position={[s.lat, s.lng]}
          icon={markerIcon(s, s.id === selectedId)}
          zIndexOffset={s.id === selectedId ? 1000 : s.severity}
          keyboard
          title={s.name}
          eventHandlers={{ click: () => onSelect(s.id) }}
        >
          <Tooltip direction="top" className="ecofi-tooltip" opacity={1}>
            {s.name} · {s.severity}
          </Tooltip>
        </Marker>
      ))}
      <FlyTo site={selected} />
    </MapContainer>
  );
}
