import ProfileIcon from "@/shared/assets/icons/profile.svg?react";
import EventsIcon from "@/shared/assets/icons/organizer-events.svg?react";
import ExploreIcon from "@/shared/assets/icons/explore.svg?react";
import FavoriteIcon from "@/shared/assets/icons/favorite.svg?react";
import TicketIcon from "@/shared/assets/icons/ticket.svg?react";
import { useAuth } from "@/entities/session";
import styled from "styled-components";
import { NavLink } from "react-router-dom";
import { routes } from "@/shared/routes";

const NavigationWrapper = styled.nav`
  width: 100%;
  background: white;
  border-top: 1px solid #e3e7ef;
`;

const NavigationInner = styled.ul`
  list-style: none;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  align-items: center;
  min-height: ${({ theme }) => theme.sizes.bottomNavHeight};
  padding: 0 0 env(safe-area-inset-bottom, 0px);
  margin: 0;

`;

const NavigationLink = styled(NavLink)`
  display: grid;
  justify-items: center;
  gap: 7px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textMuted};
  font-weight: 650;
  text-decoration: none;
  width: 100%;
  box-sizing: border-box;
  padding: 5px;
  text-align: center;

  &.active {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const profileRoute = { to: routes.profile, label: "Профиль", Icon: ProfileIcon };
const organizerRoutes = [
  { to: routes.organizerEvents, label: "События", Icon: EventsIcon },
  profileRoute,
];
const participantRoutes = [
  { to: routes.explore, label: "Обзор", Icon: ExploreIcon },
  { to: routes.favorites, label: "Избранное", Icon: FavoriteIcon },
  { to: routes.tickets, label: "Билеты", Icon: TicketIcon },
  profileRoute,
];

export function Navigation() {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  const navigationRoutes = user?.organizer ? organizerRoutes : participantRoutes;
  const navElements = navigationRoutes.map((item) => (
    <li key={item.label}>
      <NavigationLink to={item.to}>
        <item.Icon aria-hidden="true" width="21" height="21" />
        {item.label}
      </NavigationLink>
    </li>
  ));

  return (
    <NavigationWrapper>
      <NavigationInner>{navElements}</NavigationInner>
    </NavigationWrapper>
  );
}
