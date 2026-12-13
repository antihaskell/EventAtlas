import { AppProviders } from "./providers/AppProviders";
import { AppRouter } from "./router/AppRouter";
import "modern-normalize/modern-normalize.css";

export function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
