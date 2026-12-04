import { type ReactNode } from "react";

export type Tab<T extends string> = {
  id: T;
  name: string;
  icon?: ReactNode;
  content: ReactNode;
};

export type TabsProps<T extends string> = {
  tabs: Tab<T>[];
  activeID: T;
  onChange: (id: T) => void;
};