import { routes } from "@/shared/routes";
import { Actions } from "./WelcomePage.styles";
import { ButtonLink } from "@/shared/ui/button";

export function WelcomePage() {
  return (
    <>
      <header>
        <ButtonLink to={routes.onboarding} variant="ghost">
          Назад
        </ButtonLink>
        <div>
          <h1>Войдите в аккаунт</h1>
          <p>
            Синхронизируйте ваши интересы, избранное и билеты на всех
            устройствах
          </p>
        </div>
      </header>

      <Actions>
        <ButtonLink to={routes.register} variant="primary" fullWidth>
          Создать аккаунт
        </ButtonLink>
        <ButtonLink to={routes.login} variant="secondary" fullWidth>
          Войти
        </ButtonLink>
        <ButtonLink to={routes.explore} variant="ghost" fullWidth>
          Пропустить
        </ButtonLink>
      </Actions>
    </>
  );
}
