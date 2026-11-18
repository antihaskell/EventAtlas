import styled from "styled-components";
import { ButtonLink } from "../../components/Button";

const Actions = styled.footer`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: ${({ theme }) => theme.sizes.appWidth};
`;

export function WelcomeScreen() {
  return (
    <>
      <header>
        <ButtonLink to="/onboarding" variant="ghost">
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
        <ButtonLink to="/register" variant="secondary" fullWidth>
          Создать аккаунт
        </ButtonLink>
        <ButtonLink to="/login" fullWidth>
          Войти
        </ButtonLink>
        <ButtonLink to="/explore" variant="ghost" fullWidth>
          Пропустить
        </ButtonLink>
      </Actions>
    </>
  );
}
