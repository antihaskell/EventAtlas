import { Content, Page } from "./PageContainer.styles";
import type { PageContainerProps } from "./PageContainer.types";

export function PageContainer({
  children,
  centered = false,
  variant = "wide",
}: PageContainerProps) {
  return (
    <Page $variant={variant}>
      <Content $centered={centered} $variant={variant}>
        {children}
      </Content>
    </Page>
  );
}
