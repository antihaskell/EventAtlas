import { routes } from "@/shared/routes";
import { Actions, AccountTypes, SwitchButton } from "./RegisterPage.styles";
import { useState } from "react";
import { Button, ButtonLink } from "@/shared/ui/button";
import { ScreenTitle } from "@/shared/ui/screen-title";

export function RegisterPage() {
  const [accountType, setAccountType] = useState<"user" | "organizer">("user");

  return (
    <>
      <header>
        <ButtonLink to={routes.welcome} variant="ghost">
          Назад
        </ButtonLink>
        <ScreenTitle title="Создать аккаунт" subtitle="Выберите тип аккаунта" />
      </header>
      <Actions>
        <AccountTypes $active={accountType}>
          <SwitchButton>
            <input
              type="radio"
              name="accountType"
              value="user"
              checked={accountType === "user"}
              onChange={() => setAccountType("user")}
            />
            Пользователь
          </SwitchButton>
          <SwitchButton>
            <input
              type="radio"
              name="accountType"
              value="organizer"
              checked={accountType === "organizer"}
              onChange={() => setAccountType("organizer")}
            />
            Организатор
          </SwitchButton>
        </AccountTypes>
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
        {/* <div>
          <span>Или</span>
          <Link to={routes.register}>Продолжить с email</Link>
        </div> */}
        <ButtonLink to={routes.explore} variant="ghost" fullWidth>
          Пропустить регистрацию
        </ButtonLink>
      </Actions>
    </>
  );
}
