import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api";

export type Registration = {
  id: string;
  confirmed_at?: string;
  event_id: string | null;
  status: "confirmed" | "cancelled";
};

export function useRegistrations(accountId?: string) {
  return useQuery({
    queryKey: ["registrations", accountId],
    enabled: !!accountId,
    queryFn: async ({ signal }) =>
      (
        await api.get<{ items: Registration[] }>("/me/registrations", {
          signal,
        })
      ).data.items,
  });
}

export async function registerForEvent(id: string, key: string) {
  return (
    await api.post<Registration>(
      "/events/" + encodeURIComponent(id) + "/registrations",
      null,
      { headers: { "Idempotency-Key": key } }
    )
  ).data;
}
