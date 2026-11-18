import { StyledButton } from "./Button.styles";
import type { IconButtonProps } from "./Button.types";

export function IconButton({
  variant = "secondary",
  size = "md",
  type = "button",
  children,
  ...props
}: IconButtonProps) {
  return (
    <StyledButton
      {...props}
      type={type}
      $variant={variant}
      $size={size}
      $iconOnly
    >
      <span data-button-icon="" aria-hidden="true">
        {children}
      </span>
    </StyledButton>
  );
}
