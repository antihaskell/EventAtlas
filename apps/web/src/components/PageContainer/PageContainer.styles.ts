import styled from "styled-components";
import type { PageContainerVariant } from "./PageContainer.types";

type PageStyleProps = {
  $variant: PageContainerVariant;
};

type ContentStyleProps = PageStyleProps & {
  $centered: boolean;
};

export const Page = styled.main<PageStyleProps>`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: ${({ $variant }) => ($variant === "narrow" ? "24px 16px" : "0 10px")};
`;

export const Content = styled.div<ContentStyleProps>`
  width: 100%;
  max-width: ${({ theme, $variant }) =>
    $variant === "narrow" ? theme.sizes.appWidth : "1200px"};
  margin-inline: auto;
  margin-block: ${({ $centered }) => ($centered ? "auto" : "0")};
  display: flex;
  flex-direction: column;
  gap: ${({ $variant }) => ($variant === "narrow" ? "24px" : "0")};
`;
