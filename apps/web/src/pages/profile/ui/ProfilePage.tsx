import { useState } from "react";
import { useAuth } from "@/entities/session";

export function ProfilePage() {
  const { user, isLoading, error, logout } = useAuth();
  const [logoutError, setLogoutError] = useState("");

  if (isLoading) return <p>Проверяем сессию…</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!user) return <p>Вы вошли как гость.</p>;

  async function handleLogout() {
    try {
      await logout();
    } catch {
      setLogoutError("Не удалось выйти. Попробуйте ещё раз.");
    }
  }

  return (
    <section>
      <h1>Профиль</h1>
      <p>{user.email}</p>
      <button type="button" onClick={handleLogout}>
        Выйти
      </button>
      {logoutError && <p role="alert">{logoutError}</p>}
    </section>
  );
}
