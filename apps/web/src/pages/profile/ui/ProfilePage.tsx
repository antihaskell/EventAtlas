import { ProfileScreen } from "./ProfilePage.styles";
import { Link } from "react-router-dom";
import { routes } from "@/shared/routes";
import { useState } from "react";
import { useAuth } from "@/entities/session";

export function ProfilePage() {
  const { user, isLoading, error, logout } = useAuth();
  const [logoutError, setLogoutError] = useState("");

  if (isLoading) return <p>Проверяем сессию…</p>;
  if (error) return <p role="alert">{error}</p>;


  async function handleLogout() {
    try {
      await logout();
    } catch {
      setLogoutError("Не удалось выйти. Попробуйте ещё раз.");
    }
  }

  return (
    <ProfileScreen>
      <header>
        <h1>Профиль</h1>
        <span className="profile-avatar" aria-hidden="true">{(user?.participant?.display_name || user?.organizer?.public_name || user?.email || "Г").slice(0, 1)}</span>
        <h2>{user?.participant?.display_name || user?.organizer?.public_name || (user ? "Мой аккаунт" : "Гость")}</h2>
        {user && <p>{user.email}</p>}
      </header>
      <section><h2>Мои события</h2><Link to={user?.organizer ? routes.organizerEvents : routes.tickets}>{user?.organizer ? "События организации" : "Мои билеты"} →</Link></section>
      <section><h2>Аккаунт</h2>
      {user ? <button type="button" onClick={handleLogout}>
        Выйти из аккаунта
      </button> : <Link to={routes.login}>Войти в аккаунт</Link>}</section>
      {logoutError && <p role="alert">{logoutError}</p>}
    </ProfileScreen>
  );
}
