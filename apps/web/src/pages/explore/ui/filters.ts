import type { EventItem } from "@/entities/event";
export const defaultFilters = {
  date: "",
  from: "",
  to: "",
  price: "Все",
  min: "",
  max: "",
  categories: [] as string[],
  radius: "5",
  location: "near",
  area: "",
};
export type Filters = typeof defaultFilters;

export function matchesFilters(
  event: EventItem,
  filters: Filters,
  now = new Date()
) {
  const dateFormat = new Intl.DateTimeFormat("sv-SE", {
    timeZone: event.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const today = dateFormat.format(now);
  const day = dateFormat.format(new Date(event.startsAt));
  const price = event.amountMinor / 100;
  const midnight = new Date(today + "T00:00:00Z");
  const offset = (days: number) =>
    new Date(midnight.getTime() + days * 86_400_000).toISOString().slice(0, 10);
  if (filters.date === "Сегодня" && day !== today) return false;
  if (filters.date === "Завтра" && day !== offset(1)) return false;
  if (
    filters.date === "На этой неделе" &&
    (day < today || day > offset((7 - midnight.getUTCDay()) % 7))
  )
    return false;
  if (
    filters.date === "Выбрать даты" &&
    ((filters.from && day < filters.from) || (filters.to && day > filters.to))
  )
    return false;
  const area =
    filters.location === "metro" ? event.venue.metro : event.venue.district;
  if (filters.area && area !== filters.area) return false;
  if (filters.categories.length && !filters.categories.includes(event.category))
    return false;
  if (
    filters.radius &&
    event.distanceKm != null &&
    event.distanceKm > Number(filters.radius)
  )
    return false;
  if (filters.price === "Бесплатно" && price !== 0) return false;
  if (filters.price === "Платные" && price <= 0) return false;
  if (filters.min && !(price >= Number(filters.min))) return false;
  if (filters.max && !(price <= Number(filters.max))) return false;
  return true;
}
