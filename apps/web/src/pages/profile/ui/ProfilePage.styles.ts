import styled from "styled-components";

export const ProfileScreen = styled.section`
  background: #f5f7fb;
  flex: 1;
  & > header {
    padding: 24px 16px 36px;
    text-align: center;
    color: white;
    background: linear-gradient(145deg, #6057ff, #5247f5, #4a3ff3);
  }
  & header h1 {
    text-align: left;
    font-size: 22px;
  }
  & .profile-avatar {
    display: inline-grid;
    place-items: center;
    background: #ffffff30;
    border: 2px solid #ffffff80;
    border-radius: 50%;
    width: 80px;
    height: 80px;
    font-size: 32px;
  }
  & > section {
    margin: 20px 14px;
  }
  & section h2 {
    font-size: 19px;
  }
  & section :is(a, & button) {
    display: block;
    box-sizing: border-box;
    width: 100%;
    padding: 17px;
    margin-block: 8px;
    border: 1px solid #e2e6ef;
    border-radius: 16px;
    background: white;
    text-align: left;
    color: #5247f5;
    font: inherit;
    text-decoration: none;
  }
`;
