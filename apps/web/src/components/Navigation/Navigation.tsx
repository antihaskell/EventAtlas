import { NavLink } from "react-router-dom";

export function Navigation() {
  return (
    <nav aria-label="Основная навигация">
      <ul>
        <li>
          <NavLink to="/explore">Обзор</NavLink>
        </li>
        <li>
          <NavLink to="/favorites">Избранное</NavLink>
        </li>
        <li>
          <NavLink to="/tickets">Билеты</NavLink>
        </li>
        <li>
          <NavLink to="/profile">Профиль</NavLink>
        </li>
      </ul>
    </nav>
  );
}
