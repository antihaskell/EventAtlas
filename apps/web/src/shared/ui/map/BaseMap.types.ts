import type { MapProps } from "react-map-gl/maplibre";
import type { ReactNode } from "react";

export type MapVariant = "positron" | "bright" | "liberty" | "dark" | "fiord";

export type BaseMapProps = {
  variant?: MapVariant;
  initialViewState: {
    longitude: number;
    latitude: number;
    zoom: number;
    pitch?: number;
  };
  onClick?: MapProps["onClick"];
  children?: ReactNode;
};
