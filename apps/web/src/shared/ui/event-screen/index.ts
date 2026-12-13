import styled from "styled-components";

export const EventScreen = styled.section`
  box-sizing: border-box;
  width: 100%;
  flex: 1 0 auto;
  margin: 0 auto;
  background: #f5f7fb;
  color: #111b30;
  font:
    14px/1.4 "Segoe UI",
    system-ui,
    sans-serif;
  h1,
  h2 {
    margin: 0;
  }
`;
export const ScreenHeader = styled.header`
  padding: 18px 14px 20px;
  color: white;
  background: linear-gradient(#584cf6, #4d42f3);
  h1 {
    font-size: 17px;
  }
`;
export const EventList = styled.div`
  display: grid;
  gap: 16px;
  padding: 18px 12px;
`;
