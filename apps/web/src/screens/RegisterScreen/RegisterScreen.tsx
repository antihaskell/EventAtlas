import styled from "styled-components";
import { Button, ButtonLink } from "../../components/Button";

const Actions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: ${({ theme }) => theme.sizes.appWidth};
`;

const AccountTypes = styled.div`
  display: flex;
  gap: 12px;
`;

export function RegisterScreen() {
  return (
    <>
      <header>
        <ButtonLink to="/welcome" variant="ghost">
          Назад
        </ButtonLink>
        <h1>Регистрация</h1>
        <p>Выберите тип аккаунта</p>
      </header>
      <Actions>
        <fieldset>
          <legend>Тип аккаунта</legend>
          <AccountTypes>
            <label>
              <input
                type="radio"
                name="accountType"
                value="user"
                defaultChecked
              />
              Пользователь
            </label>
            <label>
              <input type="radio" name="accountType" value="organizer" />
              Организатор
            </label>
          </AccountTypes>
        </fieldset>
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
