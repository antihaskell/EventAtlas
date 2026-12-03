import { routes } from "@/shared/routes";
import { NavLink } from "react-router-dom";

export function Navigation() {
  return (
    <nav aria-label="Основная навигация">
      <ul>
        <li>
          <NavLink to={routes.explore}>Обзор</NavLink>
        </li>
        <li>
          <NavLink to={routes.favorites}>Избранное</NavLink>
        </li>
        <li>
          <NavLink to={routes.tickets}>Билеты</NavLink>
        </li>
        <li>
          <NavLink to={routes.profile}>Профиль</NavLink>
        </li>
      </ul>
    </nav>
  );
}
