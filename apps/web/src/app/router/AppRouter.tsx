import { routes } from "@/shared/routes";
import { Routes, Route } from "react-router-dom";
import { AuthLayout, MainLayout, SplashLayout } from "../layouts";
import { SplashPage } from "@/pages/splash";
import { OnboardingPage } from "@/pages/onboarding";
import { WelcomePage } from "@/pages/welcome";
import { LoginPage } from "@/pages/login";
import { RegisterPage } from "@/pages/register";
import { ExplorePage } from "@/pages/explore";
import { EventDetailsPage } from "@/pages/event-details";
import { ProfilePage } from "@/pages/profile";
import { NotFoundPage } from "@/pages/not-found";

export function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout centered />}>
        <Route path={routes.explore} element={<ExplorePage />} />
        <Route path={routes.eventDetails} element={<EventDetailsPage />} />
        <Route path={routes.favorites} />
        <Route path={routes.tickets} />
        <Route path={routes.organizer} />
        <Route path={routes.profile} element={<ProfilePage />} />
        <Route path={routes.notFound} element={<NotFoundPage />} />
      </Route>

      <Route element={<AuthLayout centered />}>
        <Route
          path={routes.onboarding}
          element={
            <OnboardingPage
              headings={{
                title: "Добро пожаловать!",
                subtitle:
                  "EventAtlas поможет вам открыть мир незабываемых событий в вашем городе",
              }}
            />
          }
        />
        <Route path={routes.welcome} element={<WelcomePage />} />
        <Route path={routes.login} element={<LoginPage />} />
        <Route path={routes.register} element={<RegisterPage />} />
      </Route>

      <Route element={<SplashLayout />}>
        <Route
          index
          element={
            <SplashPage
              title="EventAtlas"
              subtitle="Твой путь к незабываемым моментам"
              version="0.0.1"
            />
          }
        />
      </Route>
    </Routes>
  );
}
