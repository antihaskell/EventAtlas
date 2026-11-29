import styled from "styled-components";
import { useState } from "react";
import { Button, ButtonLink } from "../../components/Button";
import { ScreenTitle } from "../../components/ScreenTitle";

const Actions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: ${({ theme }) => theme.sizes.appWidth};
`;

const AccountTypes = styled.div<{ $active: "user" | "organizer" }>`
  position: relative;
  display: flex;
  justify-content: space-around;
  gap: 12px;
  padding: 4px;
  background-color: #f2f3f7;
  border-radius: 24px;

  &::before {
    content: "";
    position: absolute;
    top: 4px;
    left: 4px;
    width: calc(50% - 10px);
    height: calc(100% - 8px);
    background-color: #ffffff;
    border-radius: 20px;
    pointer-events: none;
    transition: transform 0.25s ease;
    transform: translateX(
      ${({ $active }) => ($active === "organizer" ? "calc(100% + 12px)" : "0")}
    );
  }
`;

const SwitchButton = styled.label`
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 16px;
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;

  input[type="radio"] {
    position: absolute;
    opacity: 0;
    pointer-events: none;
    -webkit-appearance: none;
    appearance: none;
    outline: none;
    border: 0;
    margin: 0;
  }
`;

export function RegisterScreen() {
  const [accountType, setAccountType] = useState<"user" | "organizer">("user");

  return (
    <>
      <header>
        <ButtonLink to="/welcome" variant="ghost">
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
          <Link to={"/register"}>Продолжить с email</Link>
        </div> */}
        <ButtonLink to="/explore" variant="ghost" fullWidth>
          Пропустить регистрацию
        </ButtonLink>
      </Actions>
    </>
  );
}
