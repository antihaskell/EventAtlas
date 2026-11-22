import styled from "styled-components";
import { theme } from "../../styles/theme";

export const SplashWrapper = styled.div`
  display: flex;

  flex-direction: column;
  justify-content: center;

  height: 100vh;
  width: 100vw;

  margin: 0;

  background-color: ${theme.colors.primary};

  text-align: center;
  color: ${theme.colors.surface};
`;

export const SplashInner = styled.div`
  margin: 0 auto;
`;

export const DescriptionInner = styled.div`
  margin-top: 33px;
  margin-bottom: 66px;
`;

export const SplashTitle = styled.h1`
  font-weight: 800;
  line-height: 1.1rem;
`;

export const SplashDescription = styled.p`
  font-weight: 500;
  line-height: 1rem;
`

export const SplashFooter = styled.footer`
  position: absolute;
  bottom: 10px;
  right: 0;
  left: 0;
  opacity: .30;
  font-weight: bold;
`