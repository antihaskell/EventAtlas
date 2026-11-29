import { useState } from "react";

import { Routes, Route } from "react-router-dom";
import {
  AuthLayout,
  MainLayout,
  SplashLayout,
} from "./components/Layouts";

import { SplashScreen } from "./screens/SplashScreen";
import { OnboardingScreen } from "./screens/OnboardingScreen";
import { WelcomeScreen } from "./screens/WelcomeScreen/WelcomeScreen";
import { LoginScreen } from "./screens/LoginScreen";
import { RegisterScreen } from "./screens/RegisterScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { EventScreen } from "./screens/EventScreen";

import { ThemeProvider } from "styled-components";
import { lightTheme, darkTheme } from "./styles/theme";

function App() {
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  return (
    <ThemeProvider theme={isDarkTheme ? darkTheme : lightTheme}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path={"/explore"} element={<HomeScreen />} />
          <Route path={"/events/:id"} element={<EventScreen />} />
          <Route path={"/favorites"} />
          <Route path={"/tickets"} />
          <Route path={"/profile"} />
          <Route path={"/organizer"} />
        </Route>

        <Route element={<AuthLayout centered />}>
          <Route
            path={"/onboarding"}
            element={
              <OnboardingScreen
                headings={{
                  title: "Добро пожаловать!",
                  subtitle:
                    "EventAtlas поможет вам открыть мир незабываемых событий в вашем городе",
                }}
              />
            }
          />
          <Route path={"/welcome"} element={<WelcomeScreen />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path={"/login"} element={<LoginScreen />} />
          <Route path={"/register"} element={<RegisterScreen />} />
        </Route>

        <Route element={<SplashLayout />}>
          <Route
            index
            element={
              <SplashScreen
                icon="/icons/logo_inverted.svg"
                title="EventAtlas"
                subtitle="Твой путь к незабываемым моментам"
                version="0.0.1"
              />
            }
          />
        </Route>
      </Routes>

      {/* <Route element={<MainLayout />}>
        <Route index element={<SplashScreen />} />
        <Route path={"/onboarding"} element={<OnboardingScreen />} />
        <Route path={"/welcome"} element={<WelcomeScreen />} />
        <Route path={"/login"} element={<AuthScreen />} />
        <Route path={"/register"} element={<AuthScreen />} />
      </Route> */}
    </ThemeProvider>
  );
}

export default App;
