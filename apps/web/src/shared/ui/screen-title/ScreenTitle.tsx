import type { ScreenTitleProps } from "./ScreenTitle.types";
import { ScreenTitleWrapper } from "./ScreenTitle.styles";
import { Icon } from "@/shared/ui/icon";
import { Title } from "@/shared/ui/title";

export function ScreenTitle({
  $align,
  icon,
  $iconSize = "lg",
  $iconVariant = "primary",
  title,
  subtitle,
}: ScreenTitleProps) {
  return (
    <ScreenTitleWrapper $align={$align}>
      {icon && <Icon $size={$iconSize} $variant={$iconVariant} svg={icon} />}
      {title && (
        <Title as={"h2"} $level={"h1"}>
          {title}
        </Title>
      )}
      {subtitle && <p>{subtitle}</p>}
    </ScreenTitleWrapper>
  );
}
