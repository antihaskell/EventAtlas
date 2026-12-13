export const routes = {
  splash: "/",
  onboarding: "/onboarding",
  welcome: "/welcome",
  login: "/login",
  register: "/register",
  explore: "/explore",
  eventDetails: "/events/:id",
  favorites: "/favorites",
  tickets: "/tickets",
  profile: "/profile",
  organizerEvents: "/organizer/events",
  organizer: "/organizer",
  notFound: "*"
} as const;

export function eventDetailsPath(id: string) {
  return `/events/${encodeURIComponent(id)}`;
}
