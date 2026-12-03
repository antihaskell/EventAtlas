export type EventItem = {
  id: string;
  title: string;
  category: string;
  startsAt: string;
  endsAt: string;
  timezone: string;
  venue: {
    name: string;
    address: string;
    longitude: number;
    latitude: number;
  };
  amountMinor: number;
  currency: string;
  rating: number;
  distanceKm: number;
  markerIconUrl: string;
};
