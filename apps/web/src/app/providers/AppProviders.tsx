import type { PropsWithChildren } from "react";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import { lightTheme } from "@/shared/config/theme";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <BrowserRouter>
      <ThemeProvider theme={lightTheme}>{children}</ThemeProvider>
    </BrowserRouter>
  );
}
