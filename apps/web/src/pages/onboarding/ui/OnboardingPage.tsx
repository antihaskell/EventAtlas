import { routes } from "@/shared/routes";
import { OnboardingBenefits } from "./OnboardingBenefits";
import { ScreenTitle } from "@/shared/ui/screen-title";
import { ButtonLink } from "@/shared/ui/button";
import { type OnboardingPageProps } from "./OnboardingPage.types";

import OnboardingIcon from "@/shared/assets/icons/logo.svg?react";

export function OnboardingPage({ headings }: OnboardingPageProps) {
  return (
    <>
      <div>
        <div>
          <ScreenTitle
            icon={<OnboardingIcon />}
            title={headings.title}
            subtitle={headings.subtitle}
            $align="center"
          />
        </div>
      </div>

      <OnboardingBenefits />

      <footer>
        <ButtonLink to={routes.welcome} size="lg" fullWidth>
          Начать
        </ButtonLink>
      </footer>
    </>
  );
}
