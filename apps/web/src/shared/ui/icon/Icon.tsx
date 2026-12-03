import { IconWrapper } from "./Icon.styles";
import { type IconProps } from "./Icon.types";

export function Icon({ $variant = "primary", $size = "md", svg }: IconProps) {
  return (
    <IconWrapper $variant={$variant} $size={$size}>
      {svg}
    </IconWrapper>
  );
}
