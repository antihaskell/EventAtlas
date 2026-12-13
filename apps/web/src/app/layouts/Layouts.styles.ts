import styled from "styled-components";

export const AuthShell = styled.div`
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  & main > div {
    box-sizing: border-box;
    padding: 24px 20px;
  }
  & header {
    text-align: center;
  }
  & header > a:first-child {
    display: flex;
    width: fit-content;
    margin-bottom: 20px;
  }
  & header p {
    color: #50607d;
    line-height: 1.5;
  }
  & footer a,
  & form button {
    min-height: 58px;
  }
  & form label {
    display: block;
    font-size: 15px;
    text-align: left;
  }
  & form input {
    box-sizing: border-box;
    min-height: 58px;
    font: inherit;
    background: white;
  }
  & form + span {
    text-align: center;
    color: #50607d;
  }
`;
