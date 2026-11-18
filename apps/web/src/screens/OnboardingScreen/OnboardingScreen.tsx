import styled from "styled-components";
import { ButtonLink } from "../../components/Button";

const Actions = styled.footer`
  max-width: ${({ theme }) => theme.sizes.appWidth};
`;

export function OnboardingScreen() {
  return (
    <>
      <header>
        <div>
          <h1>Добро пожаловать!</h1>
          <p>
            EventAtlas поможет вам открыть мир незабываемых событий в вашем
            городе
          </p>
        </div>
      </header>

      <ul>
        <li>
          <h2>Персональные рекомендации</h2>
          <p>
            Подбираем события по вашим интересам, локации и удобному времени.
          </p>
        </li>
        <li>
          <h2>Карта событий</h2>
          <p>
            Находите концерты, выставки, фестивали, конференции и многое другое
            рядом с вами в пару касаний
          </p>
        </li>
        <li>
          <h2>Простая покупка билетов</h2>
          <p>
            Бронируйте и оплачивайте билеты быстро, без сложных шагов и лишних
            форм.
          </p>
        </li>
      </ul>

      <Actions>
        <ButtonLink to="/welcome" size="lg" fullWidth>
          Начать
        </ButtonLink>
      </Actions>
    </>
  );
}
