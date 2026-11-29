import styled from "styled-components";
import { type TitleProps } from "./Title.types";
import { headingStyles } from "./Title.styles";

export const Title = styled.h1.withConfig({
  shouldForwardProp: (prop) => prop !== "$level",
})<TitleProps>`
  ${({ $level }) => headingStyles[$level ?? "h1"]}
`;
