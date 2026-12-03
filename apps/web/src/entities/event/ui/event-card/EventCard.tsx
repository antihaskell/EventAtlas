import { Link } from "react-router-dom";
import { ButtonLink } from "@/shared/ui/button";
import { eventDetailsPath } from "@/shared/routes";
import {
  formatEventDate,
  formatEventPrice,
  formatEventTime,
} from "../../lib/format-event";
import type { EventCardProps } from "./EventCard.types";

export function EventCard({ event, actions }: EventCardProps) {
  return (
    <article>
      <header>
        <p>{event.category}</p>
        <h3>
          <Link to={eventDetailsPath(event.id)}>{event.title}</Link>
        </h3>
      </header>
      <dl>
        <dt>Дата и время</dt>
        <dd>
          {formatEventDate(event)},{" "}
          {formatEventTime(event.startsAt, event.timezone)}
        </dd>
        <dt>Место</dt>
        <dd>{event.venue.name}</dd>
        <dt>Расстояние</dt>
        <dd>{event.distanceKm} км</dd>
        <dt>Цена</dt>
        <dd>{formatEventPrice(event)}</dd>
        <dt>Оценка</dt>
        <dd>{event.rating} из 5</dd>
      </dl>
      <footer>
        <ButtonLink to={eventDetailsPath(event.id)} variant="secondary">
          Подробнее
        </ButtonLink>
        {actions}
      </footer>
    </article>
  );
}
