import { routes, eventDetailsPath } from "@/shared/routes";
import { Actions, AuthForm } from "./LoginPage.styles";
import { Button, ButtonLink } from "@/shared/ui/button";

import { useAuth } from "@/entities/session";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";

export function LoginPage() {
  const { login, isLoading } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password");
    const email = formData.get("email");

    if (typeof email !== "string" || typeof password !== "string") return;
    setError("");
    setPending(true);
    try {
      const user = await login({ email: email.trim(), password });
      let nextRoute: string = routes.explore;
      if (user.organizer) {
        nextRoute = routes.organizerEvents;
      } else if (typeof state?.eventId === "string") {
        nextRoute = eventDetailsPath(state.eventId);
      } else if (state?.tickets) {
        nextRoute = routes.tickets;
      }
      navigate(nextRoute, { replace: true });
    } catch {
      setError("Не удалось войти. Проверьте данные и соединение.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <header>
        <ButtonLink to={routes.welcome} variant="ghost">
          Назад
        </ButtonLink>
        <h1>С возвращением!</h1>
        <p>Введите данные для входа в аккаунт</p>
      </header>
      <Actions>
        <AuthForm method="post" onSubmit={handleSubmit}>
          <label htmlFor="email">
            <p>Email</p>
            <input
              name="email"
              id="email"
              type="email"
              placeholder="example@site.com"
            />
          </label>
          <label htmlFor="password">
            <p>Пароль</p>
            <input
              placeholder="Введите пароль"
              autoComplete="current-password"
              type="password"
              name="password"
              id="password"
            />
          </label>

          {error && <p role="alert">{error}</p>}
          <Button
            disabled={pending || isLoading}
            type="submit"
            fullWidth
            variant="primary"
          >
            Войти
          </Button>
        </AuthForm>
        {/* <Button
          variant="secondary"
          fullWidth
          disabled
          title="Вход через Google пока не подключён"
        >
          Продолжить с Google
        </Button>
        <Button
          variant="secondary"
          fullWidth
          disabled
          title="Вход через Яндекс пока не подключён"
        >
          Продолжить с Яндекс
        </Button> */}
        <span>Нет аккаунта?</span>
        <ButtonLink to={routes.register} fullWidth>
          Зарегистрироваться
        </ButtonLink>
        <ButtonLink to={routes.explore} variant="ghost" fullWidth>
          Пропустить вход
        </ButtonLink>
      </Actions>
    </>
  );
}
