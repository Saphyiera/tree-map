"use client";
import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker as LeafletMarker } from "leaflet";
import type { TreeWithCategory } from "@/types";
import { STATUS_LABELS } from "@/types";
import { formatDate } from "@/lib/utils";

interface MapViewProps {
  trees: TreeWithCategory[];
  onDropPin?: (x: number, y: number) => void;
  editMode?: boolean;
  selectedTreeId?: string | null;
  onSelectTree?: (id: string | null) => void;
}

const MAP_W = 800;
const MAP_H = 600;

export function MapView({ trees, onDropPin, editMode = false, selectedTreeId, onSelectTree }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef<Record<string, LeafletMarker>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // Dynamic import to avoid SSR issues
    import("leaflet").then((L) => {
      // Fix default icon paths
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const bounds: [[number, number], [number, number]] = [[0, 0], [MAP_H, MAP_W]];
      const map = L.map(containerRef.current!, {
        crs: L.CRS.Simple,
        minZoom: -2,
        maxZoom: 2,
        zoomSnap: 0.5,
        zoomDelta: 0.5,
        attributionControl: false,
      });

      L.imageOverlay("/images/site-plan.svg", bounds).addTo(map);
      map.fitBounds(bounds);
      mapRef.current = map;
      setReady(true);
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markersRef.current = {};
      }
    };
  }, []);

  // Handle click for drop-pin mode
  useEffect(() => {
    if (!ready || !mapRef.current) return;
    import("leaflet").then((L) => {
      const map = mapRef.current!;
      const handler = (e: { latlng: { lat: number; lng: number } }) => {
        if (editMode && onDropPin) {
          const x = Math.max(0, Math.min(MAP_W, e.latlng.lng));
          const y = Math.max(0, Math.min(MAP_H, e.latlng.lat));
          onDropPin(x, y);
        }
      };
      map.on("click", handler);
      if (editMode) {
        map.getContainer().style.cursor = "crosshair";
      } else {
        map.getContainer().style.cursor = "";
      }
      return () => { map.off("click", handler); };
    });
  }, [ready, editMode, onDropPin]);

  // Render tree markers
  useEffect(() => {
    if (!ready || !mapRef.current) return;
    import("leaflet").then((L) => {
      const map = mapRef.current!;
      // Remove old markers
      Object.values(markersRef.current).forEach((m) => m.remove());
      markersRef.current = {};

      trees.forEach((tree) => {
        const statusInfo = STATUS_LABELS[tree.status];
        const isSelected = selectedTreeId === tree.id;

        const icon = L.divIcon({
          className: "",
          html: `<div style="
            width: ${isSelected ? 22 : 16}px;
            height: ${isSelected ? 22 : 16}px;
            border-radius: 50%;
            background: ${statusInfo.color};
            border: ${isSelected ? "3px solid white" : "2px solid white"};
            box-shadow: 0 2px 8px rgba(0,0,0,0.4);
            cursor: pointer;
            transition: all 0.2s;
          "></div>`,
          iconSize: [isSelected ? 22 : 16, isSelected ? 22 : 16],
          iconAnchor: [isSelected ? 11 : 8, isSelected ? 11 : 8],
        });

        const marker = L.marker([tree.y, tree.x], { icon })
          .addTo(map)
          .bindPopup(`
            <div style="min-width: 180px; font-family: sans-serif;">
              <strong style="color: #1a3a1a; font-size: 14px;">${tree.category.nameVi}</strong>
              ${tree.category.nameSci ? `<br/><em style="color: #6b7280; font-size: 12px;">${tree.category.nameSci}</em>` : ""}
              <br/>
              <span style="display: inline-block; margin-top: 6px; padding: 2px 8px; border-radius: 12px; font-size: 11px; background: ${statusInfo.color}22; color: ${statusInfo.color}; font-weight: 600;">${statusInfo.vi}</span>
              ${tree.plantedAt ? `<br/><span style="color: #9ca3af; font-size: 11px; margin-top: 4px; display: block;">Trồng: ${formatDate(tree.plantedAt)}</span>` : ""}
              ${tree.nursery ? `<span style="color: #9ca3af; font-size: 11px;">Vườn ươm: ${tree.nursery}</span>` : ""}
            </div>
          `, { maxWidth: 250 });

        marker.on("click", () => {
          if (onSelectTree) onSelectTree(tree.id);
        });

        markersRef.current[tree.id] = marker;
      });
    });
  }, [ready, trees, selectedTreeId, onSelectTree]);

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-slate-200">
      {editMode && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000] bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
          📍 Nhấp vào bản đồ để thả ghim / Click to drop pin
        </div>
      )}
      <div ref={containerRef} style={{ height: "500px", width: "100%" }} />
    </div>
  );
}
