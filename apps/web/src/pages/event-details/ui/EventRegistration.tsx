import { useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useAuth } from "@/entities/session";
import { useRegistrations, registerForEvent } from "@/entities/registration";
import type { EventItem } from "@/entities/event";
import { routes } from "@/shared/routes";
import { Button, ButtonLink } from "@/shared/ui/button";

export function EventRegistration({ event }: { event: EventItem }) {
  const { user, isLoading, error } = useAuth();
  const records = useRegistrations(user?.participant ? user.id : undefined);
  const client = useQueryClient();
  const key = useRef("");
  const registration = useMutation({
    mutationFn: () => {
      key.current ||= crypto.randomUUID();
      return registerForEvent(event.id, key.current);
    },
    onSuccess: () =>
      client.invalidateQueries({ queryKey: ["registrations", user?.id] }),
    onError: (err) => {
      if (isAxiosError(err) && err.response?.status === 409)
        void client.invalidateQueries({ queryKey: ["public-event", event.id] });
    },
  });
  if (isLoading) return <p>Проверяем сессию…</p>;
  if (error) return <p role="alert">{error}</p>;
  if (user?.participant && records.isPending) return <p>Проверяем запись…</p>;
  if (
    records.data?.some(
      (r) => r.event_id === event.id && r.status === "confirmed"
    ) ||
    registration.isSuccess
  )
    return (
      <>
        <p role="status">Вы записаны</p>
        <ButtonLink to={routes.favorites}>В избранное</ButtonLink>
      </>
    );
  if (records.isError)
    return (
      <Button onClick={() => records.refetch()}>
        Повторить проверку записи
      </Button>
    );
  const state = event.participation?.registration_state;
  if (state === "full") return <p>Свободных мест нет</p>;
  if (state === "not_open") return <p>Запись ещё не открылась</p>;
  if (state !== "open") {
    if (event.participation?.mode === "walk_in") return <p>Свободный вход</p>;
    return <p>Запись недоступна</p>;
  }
  if (!user)
    return (
      <ButtonLink to={routes.login} state={{ eventId: event.id }}>
        Войти и записаться
      </ButtonLink>
    );
  if (!user.participant) return <p>Для записи нужен профиль участника.</p>;
  return (
    <>
      <Button
        disabled={registration.isPending}
        onClick={() => registration.mutate()}
      >
        {registration.isPending ? "Записываем…" : "Записаться"}
      </Button>
      {registration.isError && (
        <p role="alert">
          {(isAxiosError(registration.error) &&
            registration.error.response?.data?.message) ||
            "Не удалось подтвердить запись. Попробуйте ещё раз."}
        </p>
      )}
    </>
  );
}
