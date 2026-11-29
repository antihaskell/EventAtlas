import { type ListProps } from "./List.types";
import { ListWrapper, ListItem } from "./List.styles";
import { Icon } from "../Icon";
import { Title } from "../Title";

export function List({ data }: ListProps) {
  return (
    <ListWrapper>
      {data.map((listItem, i) => (
        <ListItem key={i}>
          <div>
            {listItem.icon && <Icon $variant="soft" svg={listItem.icon} />}
          </div>
          <div>
            {listItem.title && (
              <Title as={"h3"} $level={"h3"}>
                {listItem.title}
              </Title>
            )}

            {listItem.text && <p>{listItem.text}</p>}
          </div>
        </ListItem>
      ))}
    </ListWrapper>

    // <ul>
    //   <li>
    //     <h2>Персональные рекомендации</h2>
    //     <p>Подбираем события по вашим интересам, локации и удобному времени.</p>
    //   </li>
    //   <li>
    //     <h2>Карта событий</h2>
    //     <p>
    //       Находите концерты, выставки, фестивали, конференции и многое другое
    //       рядом с вами в пару касаний
    //     </p>
    //   </li>
    //   <li>
    //     <h2>Простая покупка билетов</h2>
    //     <p>
    //       Бронируйте и оплачивайте билеты быстро, без сложных шагов и лишних
    //       форм.
    //     </p>
    //   </li>
    // </ul>
  );
}
