import { useRef, type ReactNode } from "react";

// ===== Map =====
import { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

import Map, { Marker, type MapRef } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";

// ===== Types =====
type MapEvent = {
  id: number;
  iconUrl: string;
  coords: { longitude: number; latitude: number };
};
type MapWidgetProps = {
  variant: "positron" | "bright" | "liberty" | "dark" | "fiord";
  children?: ReactNode;
  events?: MapEvent[];
};

// ===== Component =====
setWorkerUrl(workerUrl);

export function MapWidget({ variant, children, events = [] }: MapWidgetProps) {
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
      initialViewState={{
        longitude: 37.617698,
        latitude: 55.755864,
        zoom: 14,
        pitch: 0,
      }}
      maxPitch={0}
      onLoad={handleMapLoad}
      mapStyle={`https://tiles.openfreemap.org/styles/${variant}`}
    >
      {events.map((event) => (
        <Marker
          key={event.id}
          longitude={event.coords.longitude}
          latitude={event.coords.latitude}
          anchor="bottom"
        >
          <img
            src={event.iconUrl}
            alt=""
            width={36}
            height={36}
            style={{ display: "block" }}
          />
        </Marker>
      ))}
      {children}
    </Map>
  );
}
