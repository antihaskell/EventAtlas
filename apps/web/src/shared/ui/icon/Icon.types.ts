import type { ReactNode } from "react";
import type { AppTheme } from "@/shared/config/theme";

export type IconVariant = "primary" | "surface" | "soft";
export type IconSize = keyof AppTheme["iconSizes"];

export type IconStyleProps = {
  $variant?: IconVariant;
  $size?: IconSize;
};

export type IconProps = IconStyleProps & {
  svg: ReactNode;
};
