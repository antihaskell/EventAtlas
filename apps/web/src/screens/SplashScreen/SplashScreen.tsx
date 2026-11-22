import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  SplashInner,
  SplashWrapper,
  SplashFooter,
  DescriptionInner,
  SplashTitle,
  SplashDescription,
} from "./SplashScreen.styles";

import { Icon } from "../../components/Icon/Icon";
import EventAtlasIcon from "../../assets/icons/logo.svg?react";

type SplashScreenProps = {
  title: string;
  subtitle: string;
  version?: string;
};

export function SplashScreen({ title, subtitle, version }: SplashScreenProps) {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(
      () => navigate("/onboarding", { replace: true }),
      1800
    );
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <SplashWrapper>
      <SplashInner>
        <Icon size={"lg"} variant={"surface"} svg={<EventAtlasIcon />} />
        <DescriptionInner>
          <SplashTitle>{title}</SplashTitle>
          <SplashDescription>{subtitle}</SplashDescription>
        </DescriptionInner>
        <p>Загрузка...</p>
        <SplashFooter>Версия {version}</SplashFooter>
      </SplashInner>
    </SplashWrapper>
  );
}
