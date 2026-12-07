import { api } from "@/shared/api";

export type Category = {
    id: string;
    slug: string;
    name: string;
}

export async function getCategories() {
    const response = await api.get<Category[]>("/categories");
    return response.data;
}