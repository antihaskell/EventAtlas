import { FavoritesPage } from "@/pages/favorites";
import { TicketsPage } from "@/pages/tickets";
import { routes } from "@/shared/routes";
import { Routes, Route } from "react-router-dom";
import { AuthLayout, MainLayout } from "../layouts";
import { SplashPage } from "@/pages/splash";
import { OnboardingPage } from "@/pages/onboarding";
import { WelcomePage } from "@/pages/welcome";
import { LoginPage } from "@/pages/login";
import { RegisterPage } from "@/pages/register";
import { ExplorePage } from "@/pages/explore";
import { EventDetailsPage } from "@/pages/event-details";
import { OrganizerPage } from "@/pages/organizer";
import { ProfilePage } from "@/pages/profile";
import { NotFoundPage } from "@/pages/not-found";

export function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path={routes.organizer + "/*"} element={<OrganizerPage />} />
        <Route path={routes.explore} element={<ExplorePage />} />
        <Route path={routes.eventDetails} element={<EventDetailsPage />} />
        <Route path={routes.favorites} element={<FavoritesPage />} />
        <Route path={routes.tickets} element={<TicketsPage />} />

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
    </Routes>
  );
}
