export type EventItem = {
  id: string;
  title: string;
  category: string;
  startsAt: string;
  endsAt: string;
  timezone: string;
  venue: {
    name: string;
    metro?: string;
    district?: string;
    address: string;
    longitude: number;
    latitude: number;
  };
  amountMinor: number;
  currency: string;
  participation?: {
    mode: string;
    registration_state?: "open" | "full" | "not_open" | "closed";
  };
  description?: string;
  rating?: number;
  distanceKm: number | null;
  markerIconUrl: string;
};
