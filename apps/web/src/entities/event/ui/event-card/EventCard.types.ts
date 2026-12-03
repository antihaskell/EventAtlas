import type { ReactNode } from "react";
import type { EventItem } from "../../model/event.types";

export type EventCardProps = {
  event: EventItem;
  actions?: ReactNode;
};
