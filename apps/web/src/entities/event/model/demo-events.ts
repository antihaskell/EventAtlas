import type { EventItem } from "./event.types";

// Temporary data shared by the catalog, map and details until the API is connected.
export const demoEvents: readonly EventItem[] = [
  {
    id: "indie-rock",
    title: "Концерт: Indie Rock Night",
    category: "Музыка",
    startsAt: "2026-03-28T20:00:00+03:00",
    endsAt: "2026-03-28T23:30:00+03:00",
    timezone: "Europe/Moscow",
    venue: {
      name: "Клуб «16 Тонн»",
      address: "Москва, ул. Пресненский Вал, 6с2",
      longitude: 37.498375,
      latitude: 55.810254,
    },
    amountMinor: 0,
    currency: "RUB",
    rating: 4.8,
    distanceKm: 1.2,
    markerIconUrl: "/icons/logo_inverted.svg",
  },
];
