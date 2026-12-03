import { Marker } from "react-map-gl/maplibre";
import { BaseMap } from "@/shared/ui/map";
import { MarkerIcon } from "./EventsMap.styles";
import type { EventsMapProps } from "./EventsMap.types";

export function EventsMap({ events, variant = "positron" }: EventsMapProps) {
  return (
    <BaseMap
      variant={variant}
      initialViewState={{
        longitude: 37.617698,
        latitude: 55.755864,
        zoom: 14,
        pitch: 0,
      }}
    >
      {events.map((event) => (
        <Marker
          key={event.id}
          longitude={event.venue.longitude}
          latitude={event.venue.latitude}
          anchor="bottom"
        >
          <MarkerIcon src={event.markerIconUrl} alt="" width={36} height={36} />
        </Marker>
      ))}
    </BaseMap>
  );
}
