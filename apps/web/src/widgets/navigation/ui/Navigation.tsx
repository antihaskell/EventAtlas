import styled from "styled-components";
import { NavLink } from "react-router-dom";
import { routes } from "@/shared/routes";

const NavigationWrapper = styled.nav`
  width: 100%;
  position: relative;
`;

const NavigationInner = styled.ul`
  list-style: none;
  // display: grid;
  // grid-auto-flow: column;
  // grid-auto-columns: 1fr;

  display: flex;
  justify-content: space-between;

  padding: 0;
  margin: 0;

  li {
    display: inline-block;
    flex-grow: 1;
  }
`;

const NavigationLink = styled(NavLink)`
  display: inline-block;
  color: ${({ theme }) => theme.colors.textMuted};
  font-weight: 500;
  text-decoration: none;
  width: 100%;
  padding: 5px;
  text-align: center;

  &.active {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const navigationRoutes = [
  { to: routes.explore, label: "Обзор" },
  { to: routes.favorites, label: "Избранное" },
  { to: routes.tickets, label: "Билеты" },
  { to: routes.profile, label: "Профиль" },
];

export function Navigation() {
  const navElements = navigationRoutes.map((item) => (
    <li key={item.label}>
      <NavigationLink to={item.to}>{item.label}</NavigationLink>
    </li>
  ));

  return (
    <NavigationWrapper>
      <NavigationInner>{navElements}</NavigationInner>
    </NavigationWrapper>
  );
}
