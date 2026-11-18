import { Outlet } from "react-router-dom";
import { Navigation } from "../Navigation";

export function MainLayout() {
  return (
    <>
      <main>
        <Outlet />
      </main>
      <Navigation />
    </>
  );
}

export function AuthLayout() {
  return (
    <main>
      <Outlet />
    </main>
  );
}
