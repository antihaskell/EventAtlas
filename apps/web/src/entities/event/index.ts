// ui
export { EventPreview } from "./ui/event-preview/EventPreview";
export { EventCard } from "./ui/event-card/EventCard";
export type { EventCardProps } from "./ui/event-card/EventCard.types";

// model
export type { EventItem } from "./model/event.types";
export { demoEvents } from "./model/demo-events";
export {
  formatEventDate,
  formatEventTime,
  formatEventPrice,
} from "./lib/format-event";

// api
export { getEvents } from "./api/get-event"
