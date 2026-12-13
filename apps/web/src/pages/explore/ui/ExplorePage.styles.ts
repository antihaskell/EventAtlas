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
  position: absolute;
  inset: 0;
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

export const ExploreScreen = styled.div`
  background: white;
  & header h1,
  & header p {
    margin: 0;
  }
  & > header {
    padding: 8px 14px;
  }
  & > header + div {
    box-sizing: border-box;
    padding: 5px 12px 8px;
  }
  & #event-list {
    display: grid;
    gap: 12px;
    padding: 12px;
    background: #f5f7fb;
  }
  display: flex;
  flex-direction: column;
  flex: 1 0 auto;
  & > :last-child,
  & [role="tabpanel"] {
    display: flex;
    flex-direction: column;
    flex: 1 0 auto;
  }
  & #event-map {
    position: relative;
    min-height: 240px;
    flex: 1;
  }
`;
