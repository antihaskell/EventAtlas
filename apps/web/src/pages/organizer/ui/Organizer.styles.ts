import styled from "styled-components";
export const Workspace = styled.section`
  margin: 0 auto;
  width: 100%;
  max-width: 390px;
  flex: 1 0 auto;
  padding: 0 12px 12px;
  box-sizing: border-box;
  background: #f5f7fb;
  color: #192438;
  font: 15px/1.45 system-ui;
  header, > h1, > form > h1 {
    margin: 0 -12px 16px;
    padding: 22px 16px;
    background: linear-gradient(125deg,#584cf6,#4d42f3);
    color: white;
  }
  header .action { background: white; color: #5247f5; }
  article, fieldset { box-shadow: 0 4px 16px #1924380a; }
  fieldset { padding-top: 12px; }
  h1 {
    font-size: 24px;
  }
  h2 {
    font-size: 18px;
  }
  h3,
  p {
    margin: 8px 0;
  }
  article,
  fieldset,
  .tools,
  .stats {
    padding: 16px;
    margin: 12px 0;
    border: 1px solid #e1e6f1;
    border-radius: 16px;
    background: white;
    min-width: 0;
  }
  .stats,
  .tools,
  footer,
  nav {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .stats div {
    flex: 1;
  }
  .stats strong {
    display: block;
    font-size: 24px;
  }
  input,
  textarea,
  select {
    width: 100%;
    padding: 10px;
    box-sizing: border-box;
    border: 1px solid #cdd4e0;
    border-radius: 10px;
    background: white;
    color: inherit;
    font: inherit;
  }
  label {
    display: block;
    margin: 10px 0;
  }
  [aria-invalid="true"] {
    border-color: #b42318;
  }
  .field-error {
    display: block;
    color: #a82018;
    font-size: 13px;
    margin-top: 4px;
  }
  legend {
    font-weight: 700;
  }
  a {
    color: #5146df;
  }
  .action,
  button {
    display: inline-block;
    background: #5247f5;
    color: white;
    border: 0;
    border-radius: 12px;
    padding: 10px 16px;
    text-decoration: none;
    font: inherit;
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.55;
  }
  small {
    color: #5146df;
  }
  nav {
    position: sticky;
    bottom: 0;
    background: white;
    justify-content: space-around;
    border-top: 1px solid #e1e6f1;
    margin-top: 24px;
    padding: 14px 0;
  }
  nav a {
    text-decoration: none;
    font-size: 13px;
    color: #50607d;
  }
  nav a.active {
    color: #5247f5;
    font-weight: bold;
  }
`;

export const MapFrame = styled.div`
  height: 230px;
`;
