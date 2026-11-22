import styled from "styled-components";
import { type IconStyleProps, type IconSize, type IconVariant } from "./Icon.types";
import { theme } from "../../styles/theme";

const background: Record<IconVariant, string> = {
    primary: theme.colors.primary,
    surface: theme.colors.surface,
};

const fill: Record<IconVariant, string> = {
    primary: theme.colors.surface,
    surface: theme.colors.primary,
};

const sizes: Record<IconSize, string> = {
    sm: theme.btnSizes.sm,
    md: theme.btnSizes.md,
    lg: theme.btnSizes.lg,
};

export const IconWrapper = styled.div<IconStyleProps>`
    display: inline-flex;
    align-items: center;
    justify-content: center;

    border-radius: 24px;

    background-color: ${({ variant }) => background[variant ?? "primary"]};
    height: ${({ size }) => sizes[size ?? "md"]};
    width:  ${({ size }) => sizes[size ?? "md"]};

    & > svg {
        display: block;
        height: 70%;
        width:  70%;
        fill: ${({ variant }) => fill[variant ?? "primary"]};
    }

`;