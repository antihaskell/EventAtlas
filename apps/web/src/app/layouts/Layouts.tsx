import { useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import styled from "styled-components";
import { PageContainer } from "@/shared/ui/page-container";
import { Navigation } from "@/widgets/navigation";
import { AuthShell } from "./Layouts.styles";

const MainShell = styled.div`
  width: 100%;
  max-width: ${({ theme }) => theme.sizes.appWidth};
  margin-inline: auto;
  height: 100svh;
  height: 100dvh;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
`;

const MainContent = styled.main`
  min-width: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;

  > * { flex-shrink: 0; }
`;

export function MainLayout() {
  const { pathname } = useLocation();
  const content = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    content.current?.scrollTo(0, 0);
  }, [pathname]);

  return (
    <MainShell>
      <MainContent ref={content}><Outlet /></MainContent>
      <Navigation />
    </MainShell>
  );
}

export function AuthLayout({ centered = false }: { centered?: boolean }) {
  return (
    <AuthShell>
      <PageContainer centered={centered} variant="narrow">
        <Outlet />
      </PageContainer>
    </AuthShell>
  );
}
