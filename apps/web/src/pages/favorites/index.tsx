import { EventList, EventScreen, ScreenHeader } from "@/shared/ui/event-screen";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { EventCard, getEvent } from "@/entities/event";
import { useRegistrations } from "@/entities/registration";
import { useAuth } from "@/entities/session";
import { routes } from "@/shared/routes";
import { Button, ButtonLink } from "@/shared/ui/button";

function SavedEvent({ id }: { id: string }) {
  const event = useQuery({
    queryKey: ["public-event", id],
    queryFn: ({ signal }) => getEvent(id, signal),
  });

  if (event.isPending) return <p>Загружаем событие…</p>;
  if (event.isError) {
    if (isAxiosError(event.error) && event.error.response?.status === 404)
      return <p>Событие больше недоступно.</p>;
    return (
      <Button onClick={() => event.refetch()}>
        Повторить загрузку события
      </Button>
    );
  }
  return <EventCard event={event.data} />;
}

function FavoriteEvents() {
  const { user, isLoading, error } = useAuth();
  const records = useRegistrations(user?.participant ? user.id : undefined);

  if (isLoading) return <p>Проверяем сессию…</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!user) return <ButtonLink to={routes.login}>Войти в аккаунт</ButtonLink>;
  if (!user.participant) return <p>Этот раздел доступен участникам.</p>;
  if (records.isPending) return <p>Загружаем ваши записи…</p>;
  if (records.isError)
    return (
      <Button onClick={() => records.refetch()}>
        Повторить загрузку записей
      </Button>
    );
  const eventIds = new Set<string>();
  for (const record of records.data) {
    if (record.status === "confirmed" && record.event_id) {
      eventIds.add(record.event_id);
    }
  }
  if (eventIds.size === 0)
    return <p>Здесь появятся события, на которые вы запишетесь.</p>;
  return [...eventIds].map((id) => <SavedEvent key={id} id={id} />);
}

export function FavoritesPage() {
  return (
    <EventScreen>
      <ScreenHeader>
        <h1>Избранное</h1>
      </ScreenHeader>
      <EventList>
        <FavoriteEvents />
      </EventList>
    </EventScreen>
  );
}
