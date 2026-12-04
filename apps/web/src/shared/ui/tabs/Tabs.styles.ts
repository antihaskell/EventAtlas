import styled from "styled-components";

export const TabButton = styled.button`
  display: inline-flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border: 0;
  border-bottom: 3px solid transparent;
  background: transparent;
  width: 50%;
  color: ${({ theme }) => theme.colors.textMuted};
  font: inherit;
  cursor: pointer;

  &[aria-selected="true"] {
    color: ${({ theme }) => theme.colors.primary};
    border-bottom-color: currentColor;
  }
`;