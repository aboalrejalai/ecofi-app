"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import L from "leaflet";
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

// Plain Leaflet instead of react-leaflet: with Cache Components, Next.js keeps visited routes
// mounted inside <Activity> and re-runs their effects when the route is shown again. react-leaflet
// keeps a stale map in context across that cycle and crashes ("reading 'appendChild'").
// Here the map is created and destroyed by one effect, so every show gets a fresh, valid map.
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
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Create the map once per mount and remove it fully on unmount / hide.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const map = L.map(el, {
      center: MAP_CENTER,
      zoom: 8,
      minZoom: 7,
      maxZoom: 16,
      maxBounds: MAP_BOUNDS.pad(0.35),
      scrollWheelZoom: true,
    });
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      attribution: "Imagery © Esri",
      maxZoom: 18,
    }).addTo(map);
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      { maxZoom: 18, opacity: 0.9 },
    ).addTo(map);
    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = layer;

    // Keep tiles correct if the container is resized (responsive layout, route re-shown).
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // Redraw markers when the visible sites or the selection change.
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();
    for (const s of sites) {
      const selected = s.id === selectedId;
      L.marker([s.lat, s.lng], {
        icon: markerIcon(s, selected),
        zIndexOffset: selected ? 1000 : s.severity,
        keyboard: true,
        title: s.name,
        alt: s.name,
      })
        .bindTooltip(`${s.name} · ${s.severity}`, { direction: "top", className: "ecofi-tooltip", opacity: 1 })
        .on("click", () => onSelectRef.current(s.id))
        .addTo(layer);
    }
  }, [sites, selectedId]);

  // Fly to the selected site.
  useEffect(() => {
    const map = mapRef.current;
    const site = sites.find((s) => s.id === selectedId);
    if (map && site) map.flyTo([site.lat, site.lng], 10, { duration: 1.1 });
  }, [sites, selectedId]);

  return <div ref={containerRef} className={`ecofi-map h-full w-full ${className}`} />;
}
