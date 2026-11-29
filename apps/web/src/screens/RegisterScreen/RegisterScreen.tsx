import styled from "styled-components";
import { Button, ButtonLink } from "../../components/Button";
import { ScreenTitle } from "../../components/ScreenTitle";

const Actions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: ${({ theme }) => theme.sizes.appWidth};
`;

const AccountTypes = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 4px;
  background-color: #f2f3f7;
  border-radius: 24px;

  &::before {
    content: "";
    position: absolute;
    top: 4px;
    left: 4px;
    width: calc(50% - 4px - 6px); /* половина минус padding и половина gap */
    height: calc(100% - 8px);
    background-color: #ffffff;
    border-radius: 20px;
    transition: transform 0.25s ease;
    z-index: 0;
  }

  /* если выбран organizer — сдвигаем на ширину колонки + gap */
  &:has(input[value="organizer"]:checked)::before {
    transform: translateX(calc(100% + 12px));
  }
`;

const SwitchButton = styled.label`
  position: relative;
  z-index: 1; /* текст над белым фоном */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 16px;
  cursor: pointer;
  user-select: none;

  input[type="radio"] {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
`;

export function RegisterScreen() {
  return (
    <>
      <header>
        <ButtonLink to="/welcome" variant="ghost">
          Назад
        </ButtonLink>
        <ScreenTitle title="Создать аккаунт" subtitle="Выберите тип аккаунта" />
      </header>
      <Actions>
        <AccountTypes>
          <SwitchButton>
            <input
              type="radio"
              name="accountType"
              value="user"
              defaultChecked
            />
            Пользователь
          </SwitchButton>
          <SwitchButton>
            <input type="radio" name="accountType" value="organizer" />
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
