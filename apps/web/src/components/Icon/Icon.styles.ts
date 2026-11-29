import styled from "styled-components";
import { type IconStyleProps } from "./Icon.types";

export const IconWrapper = styled.div.withConfig({
    shouldForwardProp: (prop) => prop !== "$variant" && prop !== "$size"
})<IconStyleProps>`
    display: inline-flex;
    align-items: center;
    justify-content: center;

    background-color: ${({ theme, $variant }) =>
        theme.colors[$variant ?? "primary"]};

    border-radius: ${({$size}) => 
        $size === "lg" ? "24px" : "12px"};

    height: ${({ theme, $size }) => theme.btnSizes[$size ?? "md"]};
    width:  ${({ theme, $size }) => theme.btnSizes[$size ?? "md"]};

    & > svg {
        display: block;
        height: 70%;
        width:  70%;
        fill: ${({ theme, $variant }) =>
            $variant === "surface" ? theme.colors.primary : theme.colors.surface};
    }
`;