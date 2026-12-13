import { isAxiosError } from "axios";

export type OrganizerEvent = {
  id: string;
  title: string | null;
  description: string | null;
  status: string;
  category_id: string | null;
  starts_at: string | null;
  ends_at: string | null;
  timezone: string | null;
  place: {
    city_id: string | null;
    name: string | null;
    address: string | null;
    location: { coordinates: number[] } | null;
  } | null;
  participation: { mode: string | null; capacity: number | null } | null;
};
export function errorText(error: unknown) {
  if (isAxiosError(error))
    return error.response?.data?.message || "Не удалось связаться с сервером.";
  return "Не удалось выполнить запрос.";
}
export const statuses: Record<string, string> = {
  draft: "Черновик",
  published: "Опубликовано",
  finished: "Завершено",
  cancelled: "Отменено",
};
