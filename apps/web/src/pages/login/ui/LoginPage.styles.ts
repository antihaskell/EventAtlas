import styled from "styled-components";

export const Actions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: ${({ theme }) => theme.sizes.appWidth};
`;

export const AuthForm = styled.form`

  label {
    font-size: 1.2rem;
    font-weight: 500;
    margin-block: 15px;
  }

  p {
    margin: 0;
  }

  input {
    margin-block: 10px;
    width: 100%;
    border-radius: ${({theme}) => theme.radii.control};
    border: 1px solid ${({theme}) => theme.colors.soft};
    padding: 8px 12px; 
  }
`
