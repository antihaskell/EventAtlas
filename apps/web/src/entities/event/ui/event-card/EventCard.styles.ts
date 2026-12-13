import styled from "styled-components";

export const Card = styled.article`
  border-radius: 18px;
  background: white;
  border: 1px solid #e3e7ef;
  & > a {
    display: grid;
    grid-template-columns: 76px 1fr;
    gap: 12px;
    align-items: start;
    padding: 12px;
    color: #141d31;
    text-decoration: none;
  }
  & .catalog-icon {
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    background: #eeecff;
    border-radius: 14px;
  }
  & small {
    display: inline-block;
    margin: 4px 0;
    padding: 3px 8px;
    border-radius: 20px;
    color: #236449;
    background: #e7faef;
  }
  & strong {
    display: block;
    font-size: 16px;
  }
  & p {
    margin: 3px 0;
    color: #50607d;
    font-size: 13px;
  }
`;
