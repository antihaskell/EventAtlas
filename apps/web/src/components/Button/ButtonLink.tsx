import { StyledButtonLink } from "./Button.styles";
import type { ButtonLinkProps } from "./Button.types";

export function ButtonLink({
  variant = "primary",
  size = "md",
  fullWidth = false,
  startIcon,
  endIcon,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <StyledButtonLink
      {...props}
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
    </StyledButtonLink>
  );
}
