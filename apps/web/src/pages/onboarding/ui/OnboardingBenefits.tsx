import { List } from "@/shared/ui/list";
import ListRecomendationsLogo from "@/shared/assets/icons/clocks.svg?react";
import ListEventMapLogo from "@/shared/assets/icons/marker.svg?react";
import ListTicketBuyLogo from "@/shared/assets/icons/case.svg?react";

const benefits = [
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

export function OnboardingBenefits() {
  return <List data={benefits} />;
}
