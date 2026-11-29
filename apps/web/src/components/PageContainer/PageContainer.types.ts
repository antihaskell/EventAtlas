import type { ReactNode } from "react";

export type PageContainerVariant = "narrow" | "wide";

export type PageContainerProps = {
  children: ReactNode;
  centered?: boolean;
  variant?: PageContainerVariant;
};
