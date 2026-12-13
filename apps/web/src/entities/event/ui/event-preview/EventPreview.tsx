import { Link } from "react-router-dom";
import styled from "styled-components";
import {
  formatEventPrice,
  formatEventTime,
  type EventItem,
} from "@/entities/event";
import { eventDetailsPath } from "@/shared/routes";

const Preview = styled(Link)`
  position: absolute;
  z-index: 1;
  inset: auto 10px 20px;
  width: calc(100% - 40px);
  margin-inline: auto;
  padding: 12px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  border-radius: ${({ theme }) => theme.radii.card};
  text-decoration: none;
  overflow-wrap: anywhere;

  strong,
  small,
  span {
    display: block;
  }
`;

export function EventPreview({ event }: { event: EventItem }) {
  const startsAt = new Date(event.startsAt);
  const day = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: event.timezone,
  });
  const date = day.format(startsAt);
  return (
    <Preview to={eventDetailsPath(event.id)}>
      <strong>{event.title}</strong>
      <small>{formatEventPrice(event)}</small>
      <time dateTime={event.startsAt}>
        {date === day.format(new Date()) ? "Сегодня" : date},{" "}
        {formatEventTime(event.startsAt, event.timezone)}
      </time>
      <span>
        {event.venue.name}
        {event.distanceKm != null &&
          `, ${event.distanceKm.toLocaleString("ru-RU")} км`}
      </span>
    </Preview>
  );
}
