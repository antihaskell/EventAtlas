import styled from "styled-components";

export const SplashWrapper = styled.div`
  display: flex;

  flex-direction: column;
  justify-content: center;

  min-height: 100svh;
  width: 100%;

  margin: 0;

  background: radial-gradient(circle at 20% 14%, #ffffff26, transparent 40%), linear-gradient(145deg, #4d44f5, #6648f6 55%, #8b23ff);

  text-align: center;
  color: ${({ theme }) => theme.colors.surface};
`;

export const SplashInner = styled.div`
  margin: 0 auto;
`;

export const SplashFooter = styled.footer`
  position: absolute;
  bottom: 10px;
  right: 0;
  left: 0;
  opacity: 0.3;
  font-weight: bold;
`;
