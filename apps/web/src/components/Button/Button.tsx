import { StyledButton } from "./Button.styles";
import type { ButtonProps } from "./Button.types";

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  startIcon,
  endIcon,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <StyledButton
      {...props}
      type={type}
      $variant={variant}
      $size={size}
      $fullWidth={fullWidth}
    >
      {startIcon && (
        <span data-button-icon="" aria-hidden="true">
          {startIcon}
        </span>
      )}
      {children}
      {endIcon && (
        <span data-button-icon="" aria-hidden="true">
          {endIcon}
        </span>
      )}
    </StyledButton>
  );
}
