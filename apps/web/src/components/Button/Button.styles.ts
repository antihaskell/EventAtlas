import styled, { css } from "styled-components";
import { Link } from "react-router-dom";
import type { ButtonSize, ButtonVariant } from "./Button.types";

interface ButtonStyleProps {
  $variant: ButtonVariant;
  $size: ButtonSize;
  $fullWidth?: boolean;
  $iconOnly?: boolean;
}

const sizes = {
  sm: { height: "36px", padding: "8px 12px", icon: "16px" },
  md: { height: "44px", padding: "12px 16px", icon: "20px" },
  lg: { height: "52px", padding: "16px 20px", icon: "24px" },
};

const buttonStyles = css<ButtonStyleProps>`
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: ${({ $size }) => sizes[$size].height};
  width: ${({ $iconOnly, $fullWidth, $size }) =>
    $iconOnly ? sizes[$size].height : $fullWidth ? "100%" : "auto"};
  padding: ${({ $iconOnly, $size }) =>
    $iconOnly ? "0" : sizes[$size].padding};
  border: 1px solid
    ${({ theme, $variant }) =>
      $variant === "secondary" ? theme.colors.border : "transparent"};
  border-radius: ${({ theme }) => theme.radii.control};
  background: ${({ theme, $variant }) =>
    $variant === "primary"
      ? theme.colors.primary
      : $variant === "secondary"
        ? theme.colors.surface
        : "transparent"};
  color: ${({ theme, $variant }) =>
    $variant === "primary"
      ? theme.colors.surface
      : $variant === "secondary"
        ? theme.colors.text
        : theme.colors.primary};
  font: inherit;
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
  text-decoration: none;
  vertical-align: middle;
  cursor: pointer;
  appearance: none;
  -webkit-tap-highlight-color: transparent;
  transition:
    filter 150ms ease,
    transform 150ms ease,
    opacity 150ms ease;

  &:hover:not(:disabled) {
    filter: brightness(0.94);
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 3px;
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  [data-button-icon] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  [data-button-icon] > svg,
  [data-button-icon] > img {
    width: ${({ $size }) => sizes[$size].icon};
    height: ${({ $size }) => sizes[$size].icon};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const StyledButton = styled.button<ButtonStyleProps>`
  ${buttonStyles}
`;

export const StyledButtonLink = styled(Link)<ButtonStyleProps>`
  ${buttonStyles}
`;
