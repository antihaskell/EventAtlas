import styled from "styled-components";
import type { ScreenTitleWrapperProps } from "./ScreenTitle.types";

export const ScreenTitleWrapper = styled.div<ScreenTitleWrapperProps>`
  text-align: ${({ $align = "left" }) => $align};
`;
