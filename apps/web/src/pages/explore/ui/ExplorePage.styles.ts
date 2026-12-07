import styled from "styled-components";

export const ScreenHeader = styled.header`
  background-color: #ffffff;
  padding: 5px 10px;
`;

export const ScreenHeaderInner = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

  & > :last-child {
    margin-left: auto;
  }
`;

export const MapContainer = styled.div`
  height: 450px;
  width: 100%;
`;

export const LogoWrapper = styled.span`
  background-color: #5247f5;
  display: inline-block;
  padding: 7px;
  border-radius: 11px;
  width: 34px;
  height: 34px;
  text-align: center;
`;

export const Title = styled.h1`
  font-size: 18px;
`;

export const SmallText = styled.p`
  font-size: 10px;
`;

export const SearchRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  > form {
    flex: 1;
    min-width: 0;
  }
  > form input {
    width: 100%;
    height: 44px;
    box-sizing: border-box;
  }
`;
