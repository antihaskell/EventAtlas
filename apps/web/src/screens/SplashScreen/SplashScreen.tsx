import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { ScreenTitle } from "../../components/ScreenTitle";
import {
  SplashInner,
  SplashWrapper,
  SplashFooter,
} from "./SplashScreen.styles";

import Logo from "../../assets/icons/logo.svg?react";

import { type SplashScreenProps } from "./SplashScreen.types";

export function SplashScreen({
  icon,
  title,
  subtitle,
  version,
}: SplashScreenProps) {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(
      () => navigate("/onboarding", { replace: true }),
      3600
    );
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <SplashWrapper>
      <SplashInner>
        <ScreenTitle
          $align="center"
          $iconSize="lg"
          $iconVariant="surface"
          icon={<Logo />}
          title={title}
          subtitle={subtitle}
        />
        <p>Загрузка...</p>
        <SplashFooter>Версия {version}</SplashFooter>
      </SplashInner>
    </SplashWrapper>
  );
}
