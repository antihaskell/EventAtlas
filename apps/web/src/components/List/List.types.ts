import type { ReactNode } from "react";

export type ListElement = {
    title?: string;
    text?: string;
    icon: ReactNode;
}

export type ListProps = {
    data: ListElement[];
}