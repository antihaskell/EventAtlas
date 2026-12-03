import { routes } from "@/shared/routes";
import { Actions } from "./LoginPage.styles";
import { Button, ButtonLink } from "@/shared/ui/button";

export function LoginPage() {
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
        <Button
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
        </Button>
        <Button
          variant="secondary"
          fullWidth
          disabled
          title="Вход по телефону пока не подключён"
        >
          Продолжить с телефоном
        </Button>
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
