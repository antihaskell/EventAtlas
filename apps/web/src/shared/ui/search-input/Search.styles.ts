import styled from "styled-components";

export const SearchInput = styled.input`
  background-color: ${({ theme }) => theme.colors.textSurface};
  color: ${({ theme }) => theme.colors.textMuted};
  padding: 10px;
  border: 1px solid ${({ theme }) => theme.colors.textGhosted};
  border-radius: ${({ theme }) => theme.radii.card};
`;