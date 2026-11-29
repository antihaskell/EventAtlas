import type { ReactNode } from "react";
import type { IconStyleProps } from "../Icon/Icon.types";

export type ScreenTitleWrapperProps = {
  $align?: "right" | "center" | "left";
};

export type ScreenTitleProps = ScreenTitleWrapperProps & {
  icon?: ReactNode;
  $iconVariant?: IconStyleProps["$variant"];
  $iconSize?: IconStyleProps["$size"];

  title: string;
  subtitle?: string;
};