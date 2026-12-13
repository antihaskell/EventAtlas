import { useRef } from "react";
import styled from "styled-components";

// ===== Map =====
import { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

import Map, { type MapRef } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import type { BaseMapProps } from "./BaseMap.types";

const MapFrame = styled.div`
  display: grid;
  height: 100%;
  grid-template-rows: minmax(0, 1fr) auto;
  grid-template-columns: minmax(0, 1fr);
`;

const Credits = styled.small`
  padding: 3px 8px;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 12px;
  line-height: 1.5;
  text-align: end;

  position: absolute;
  bottom: 0;
  right: auto;

  a {
    color: inherit;
  }
`;

// ===== Component =====
setWorkerUrl(workerUrl);

export function BaseMap({
  variant = "positron",
  initialViewState,
  onClick,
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
    <MapFrame>
      <Map
        onClick={onClick}
        ref={mapRef}
        initialViewState={initialViewState}
        maxPitch={0}
        onLoad={handleMapLoad}
        mapStyle={`https://tiles.openfreemap.org/styles/${variant}`}
        attributionControl={false}
      >
        {children}
        <Credits>
          © <a href="https://openmaptiles.org/">OpenMapTiles</a> · Данные{" "}
          <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>
        </Credits>
      </Map>
    </MapFrame>
  );
}
