import type { AxiosResponse } from "axios";
import { api } from "@/shared/api";
import type { EventItem } from "../model/event.types";

type ApiEvent = {
  id: string;
  title: string;
  category_id: string;
  starts_at: string;
  ends_at: string;
  timezone: string;
  place: {
    name: string;
    address: string;
    location: { coordinates: [number, number] };
  };
  price: { amount_minor: number; currency: string };
  distance_m: number | null;
  participation?: EventItem["participation"];
  description?: string;
};
type Page = { items: ApiEvent[]; next_cursor: string | null };

function toEvent(row: ApiEvent, categories: Map<string, string>): EventItem {
  const [longitude, latitude] = row.place.location.coordinates;
  return {
    id: row.id,
    title: row.title,
    category: categories.get(row.category_id) ?? "Без категории",
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    timezone: row.timezone,
    venue: {
      name: row.place.name,
      address: row.place.address,
      longitude,
      latitude,
    },
    amountMinor: row.price.amount_minor,
    currency: row.price.currency,
    distanceKm: row.distance_m == null ? null : row.distance_m / 1000,
    participation: row.participation,
    description: row.description,
    markerIconUrl: "/icons/marker-lecture.svg",
  };
}
async function categoryNames(signal?: AbortSignal) {
  const { data } = await api.get<{ id: string; name: string }[]>(
    "/categories",
    { signal }
  );
  return new Map(data.map((c) => [c.id, c.name]));
}
export async function getEvents(signal?: AbortSignal) {
  const names = await categoryNames(signal);
  const events: EventItem[] = [];
  let cursor: string | null = null;
  do {
    const response: AxiosResponse<Page> = await api.get<Page>("/events", {
      params: { limit: 100, cursor: cursor ?? undefined },
      signal,
    });
    events.push(...response.data.items.map((row) => toEvent(row, names)));
    cursor = response.data.next_cursor;
  } while (cursor);
  return events;
}
export async function getEvent(id: string, signal?: AbortSignal) {
  const [response, names] = await Promise.all([
    api.get<ApiEvent>("/events/" + encodeURIComponent(id), { signal }),
    categoryNames(signal),
  ]);
  return toEvent(response.data, names);
}
