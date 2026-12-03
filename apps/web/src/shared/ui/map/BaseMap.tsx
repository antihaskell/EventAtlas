import { useRef } from "react";

// ===== Map =====
import { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

import Map, { type MapRef } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import type { BaseMapProps } from "./BaseMap.types";

// ===== Component =====
setWorkerUrl(workerUrl);

export function BaseMap({
  variant = "positron",
  initialViewState,
  children,
}: BaseMapProps) {
  const mapRef = useRef<MapRef>(null);

  const handleMapLoad = () => {
    const map = mapRef.current?.getMap();
    if (!map) return;

    const layers = map.getStyle().layers;
    layers.forEach((layer) => {
      if (layer.type === "fill-extrusion") {
        map.setLayoutProperty(layer.id, "visibility", "none");
      }
      if (
        layer.type === "symbol" &&
        layer.layout?.["text-field"] &&
        JSON.stringify(layer.layout["text-field"]).includes("name")
      ) {
        map.setLayoutProperty(layer.id, "text-field", [
          "coalesce",
          ["get", "name:ru"],
          ["get", "name:nonlatin"],
          ["get", "name"],
          ["get", "name:latin"],
        ]);
      }
    });
  };

  return (
    <Map
      ref={mapRef}
      initialViewState={initialViewState}
      maxPitch={0}
      onLoad={handleMapLoad}
      mapStyle={`https://tiles.openfreemap.org/styles/${variant}`}
    >
      {children}
    </Map>
  );
}
