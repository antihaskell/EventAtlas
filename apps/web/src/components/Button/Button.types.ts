import type { ComponentPropsWithRef, ReactNode } from "react";
import type { Link } from "react-router-dom";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonAppearanceProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

export type ButtonProps = ComponentPropsWithRef<"button"> &
  ButtonAppearanceProps;

export type ButtonLinkProps = ComponentPropsWithRef<typeof Link> &
  ButtonAppearanceProps;

export type IconButtonProps = Omit<
  ButtonProps,
  "children" | "aria-label" | "startIcon" | "endIcon" | "fullWidth"
> & {
  "aria-label": string;
  children: ReactNode;
};
