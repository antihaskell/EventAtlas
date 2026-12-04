import { useState } from "react";
import { EventPreview } from "@/entities/event/";
import styled from "styled-components";

import { Marker } from "react-map-gl/maplibre";
import { BaseMap } from "@/shared/ui/map";
import { MarkerIcon } from "./EventsMap.styles";
import type { EventsMapProps } from "./EventsMap.types";

const EventCounter = styled.div`
  position: absolute;
  top: 10px;
  left: 10px;
  border-radius: ${({ theme }) => theme.radii.icon};
  background-color: ${({ theme }) => theme.colors.surface};
  padding: 5px 25px;
  font-weight: 600;
`;

const MarkerButton = styled.button`
  display: block;
  padding: 0;
  background: transparent;
  border: 0;
  cursor: pointer;
`;

export function EventsMap({ events, variant = "positron" }: EventsMapProps) {
  const [selectedId, setSelectedId] = useState<string>();
  const selected = events.find((event) => event.id === selectedId) ?? events[0];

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
      <EventCounter>{events.length} событий</EventCounter>

      {/* Marks */}
      {events.map((event) => (
        <Marker
          key={event.id}
          longitude={event.venue.longitude}
          latitude={event.venue.latitude}
          anchor="bottom"
        >
          <MarkerButton
            type="button"
            aria-label={event.title}
            aria-pressed={selected?.id === event.id}
            onClick={() => setSelectedId(event.id)}
          >
            <MarkerIcon
              src={event.markerIconUrl}
              alt=""
              width={36}
              height={36}
            />
          </MarkerButton>
        </Marker>
      ))}
      {selected && <EventPreview event={selected} />}
    </BaseMap>
  );
}
