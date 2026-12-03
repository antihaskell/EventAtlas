import type { EventItem } from "../model/event.types";

export function formatEventDate(event: EventItem) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: event.timezone,
  }).format(new Date(event.startsAt));
}

export function formatEventTime(date: string, timezone: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: timezone,
  }).format(new Date(date));
}

export function formatEventPrice(event: EventItem, freeLabel = "Бесплатно") {
  if (event.amountMinor === 0) return freeLabel;
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: event.currency,
  }).format(event.amountMinor / 100);
}
