import styled from "styled-components";
import { Button, ButtonLink } from "../../components/Button";

const Actions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: ${({ theme }) => theme.sizes.appWidth};
`;

export function LoginScreen() {
  return (
    <>
      <header>
        <ButtonLink to="/welcome" variant="ghost">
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
        <ButtonLink to="/register" fullWidth>
          Зарегистрироваться
        </ButtonLink>
        <ButtonLink to="/explore" variant="ghost" fullWidth>
          Пропустить вход
        </ButtonLink>
      </Actions>
    </>
  );
}
