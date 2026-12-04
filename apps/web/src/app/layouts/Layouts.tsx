import { Outlet } from "react-router-dom";
import { Navigation } from "@/widgets/navigation";
import styled from "styled-components";
import { PageContainer } from "@/shared/ui/page-container";

type LayoutProps = {
  centered?: boolean;
};

const LayoutShell = styled.div`
  min-height: 100svh;
  display: flex;
  flex-direction: column;
`;

export function MainLayout({ centered = false }: LayoutProps) {
  return (
    <LayoutShell>
      <PageContainer centered={centered} variant="narrow">
        <Outlet />
        <Navigation />
      </PageContainer>
    </LayoutShell>
  );
}

export function AuthLayout({ centered = false }: LayoutProps) {
  return (
    <LayoutShell>
      <PageContainer centered={centered} variant="narrow">
        <Outlet />
      </PageContainer>
    </LayoutShell>
  );
}

export function SplashLayout() {
  return (
    <>
      <Outlet />
    </>
  );
}
