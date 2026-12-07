import { routes } from "@/shared/routes";
import { Actions } from "./LoginPage.styles";
import { Button, ButtonLink } from "@/shared/ui/button";

import { useAuth } from "@/entities/session";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export function LoginPage() {
  const { login, isLoading } = useAuth();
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
      await login({ email: email.trim(), password });
      navigate(routes.explore, { replace: true });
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
        <h1>Вход в аккаунт</h1>
        <p>Выберите удобный способ</p>
      </header>
      <Actions>
        <form method="post" onSubmit={handleSubmit}>
          <label htmlFor="email">
            Введите почту
            <br />
            <input
              name="email"
              id="email"
              type="email"
              placeholder="example@site.com"
            />
          </label>
          <br />
          <label htmlFor="password">
            Введите пароль
            <br />
            <input type="password" name="password" id="password" />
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
        </form>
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
        <span>Или</span>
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
