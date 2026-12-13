import { Link } from "react-router-dom";
import { Card } from "./EventCard.styles";
import { eventDetailsPath } from "@/shared/routes";
import {
  formatEventDate,
  formatEventPrice,
  formatEventTime,
} from "../../lib/format-event";
import type { EventCardProps } from "./EventCard.types";

export function EventCard({ event, actions }: EventCardProps) {
  return (
    <Card>
      <Link to={eventDetailsPath(event.id)}>
        <span className="catalog-icon"><img src={event.markerIconUrl} alt="" width="42" height="42" /></span>
        <div>
          <strong>{event.title}</strong>
          <small>{formatEventPrice(event)}</small>
          <p>{formatEventDate(event)}, {formatEventTime(event.startsAt, event.timezone)}</p>
          <p>{event.venue.name}</p>
          {event.distanceKm != null && <p>{event.distanceKm} км</p>}
        </div>
      </Link>
      {actions}
    </Card>
  );
}
