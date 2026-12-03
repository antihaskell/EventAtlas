import type { EventItem } from "@/entities/event";
import type { MapVariant } from "@/shared/ui/map";

export type EventsMapProps = {
  events: readonly EventItem[];
  variant?: MapVariant;
};
