import { Routes, Route } from "react-router-dom";
import { AuthLayout, MainLayout } from "./components/Layouts";

import { SplashScreen } from "./screens/SplashScreen";
import { OnboardingScreen } from "./screens/OnboardingScreen";
import { WelcomeScreen } from "./screens/WelcomeScreen/WelcomeScreen";
import { LoginScreen } from "./screens/LoginScreen";
import { RegisterScreen } from "./screens/RegisterScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { EventScreen } from "./screens/EventScreen";

function App() {
  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/explore" element={<HomeScreen />} />
          <Route path={"/events/:id"} element={<EventScreen />} />
          <Route path={"/favorites"} />
          <Route path={"/tickets"} />
          <Route path={"/profile"} />
          <Route path={"/organizer"} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route
            index
            element={
              <SplashScreen
                title="EventAtlas"
                subtitle="Твой путь к незабываемым моментам"
                version="0.0.1"
              />
            }
          />
          <Route path={"/onboarding"} element={<OnboardingScreen />} />
          <Route path={"/welcome"} element={<WelcomeScreen />} />
          <Route path={"/login"} element={<LoginScreen />} />
          <Route path={"/register"} element={<RegisterScreen />} />
        </Route>
      </Routes>

      {/* <Route element={<MainLayout />}>
        <Route index element={<SplashScreen />} />
        <Route path={"/onboarding"} element={<OnboardingScreen />} />
        <Route path={"/welcome"} element={<WelcomeScreen />} />
        <Route path={"/login"} element={<AuthScreen />} />
        <Route path={"/register"} element={<AuthScreen />} />
      </Route> */}
    </>
  );
}

export default App;
