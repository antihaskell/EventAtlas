import { type ListProps } from "./List.types";
import { ListWrapper, ListItem } from "./List.styles";
import { Icon } from "@/shared/ui/icon";
import { Title } from "@/shared/ui/title";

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
  );
}
