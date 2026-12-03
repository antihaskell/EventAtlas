import styled from "styled-components";

export const Actions = styled.footer`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: ${({ theme }) => theme.sizes.appWidth};
`;
