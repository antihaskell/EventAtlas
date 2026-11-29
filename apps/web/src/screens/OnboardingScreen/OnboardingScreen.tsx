import styled from "styled-components";
import { ScreenTitle } from "../../components/ScreenTitle";
import { ButtonLink } from "../../components/Button";
import { Icon } from "../../components/Icon";
import { type OnboardingScreenProps } from "./OnboardingScreen.types";
import { List } from "../../components/List";
const Actions = styled.footer``;

// icons
import OnboardingIcon from "../../assets/icons/logo.svg?react";
import ListRecomendationsLogo from "../../assets/icons/clocks.svg?react";
import ListEventMapLogo from "../../assets/icons/marker.svg?react";
import ListTicketBuyLogo from "../../assets/icons/case.svg?react";

const dataTest = [
  {
    icon: <ListRecomendationsLogo />,
    title: "Персональные рекомендации",
    text: "Подбираем события по вашим интересам, локации и удобному времени.",
  },
  {
    icon: <ListEventMapLogo />,
    title: "Карта событий",
    text: "Находите концерты, выставки, фестивали, конференции и многое другое рядом с вами в пару касаний",
  },
  {
    icon: <ListTicketBuyLogo />,
    title: "Простая покупка билетов",
    text: "Бронируйте и оплачивайте билеты быстро, без сложных шагов и лишних форм.",
  },
];

export function OnboardingScreen({ headings }: OnboardingScreenProps) {
  return (
    <>
      <div>
        <div>
          {/* <Icon $size="lg" $variant="primary" svg={<OnboardingIcon />} /> */}
          <ScreenTitle
            icon={<OnboardingIcon />}
            title={headings.title}
            subtitle={headings.subtitle}
            $align="center"
          />
        </div>
      </div>

      <List data={dataTest} />

      <Actions>
        <ButtonLink to="/welcome" size="lg" fullWidth>
          Начать
        </ButtonLink>
      </Actions>
    </>
  );
}
