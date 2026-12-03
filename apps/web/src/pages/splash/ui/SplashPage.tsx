import { routes } from "@/shared/routes";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { ScreenTitle } from "@/shared/ui/screen-title";
import { SplashInner, SplashWrapper, SplashFooter } from "./SplashPage.styles";

import Logo from "@/shared/assets/icons/logo.svg?react";

import { type SplashPageProps } from "./SplashPage.types";

export function SplashPage({ title, subtitle, version }: SplashPageProps) {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(
      () => navigate(routes.onboarding, { replace: true }),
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
