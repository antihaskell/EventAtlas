import styled from "styled-components";
import { MapWidget } from "../../components/Map";

const ScreenHeader = styled.header`
  background-color: #ffffff;
  padding: 5px 10px;
`;

const ScreenHeaderInner = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

  & span:last-child {
    margin-left: auto;
  }
`;

const MapContainer = styled.div`
  height: 100vh;
  width: 100vw;
`;

const LogoWrapper = styled.span`
  background-color: #5247f5;
  display: inline-block;
  padding: 7px;
  border-radius: 11px;
  width: 34px;
  height: 34px;
  text-align: center;
`;

const TextWrapper = styled.h1`
  font-size: 18px;
`;

export function HomeScreen() {
  return (
    <>
      <ScreenHeader>
        <ScreenHeaderInner>
          <LogoWrapper>
            <img src="icons/Logo.svg" alt="EventAtlas logo" />
          </LogoWrapper>

          <TextWrapper>EventAtlas</TextWrapper>

          <LogoWrapper>
            <img src="icons/Notifications.svg" alt="EventAtlas logo" />
          </LogoWrapper>
        </ScreenHeaderInner>
      </ScreenHeader>

      <MapContainer>
        <MapWidget variant="positron" />
      </MapContainer>
    </>
  );
}
