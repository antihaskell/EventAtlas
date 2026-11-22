import type { ReactNode } from "react";
import { type theme } from "../../styles/theme";

export type IconVariant = "primary" | "surface";
export type IconSize = keyof typeof theme.btnSizes;

export type IconStyleProps = {
    variant?: IconVariant;
    size?: IconSize;
}

export type IconProps = IconStyleProps & {
    svg: ReactNode;
};