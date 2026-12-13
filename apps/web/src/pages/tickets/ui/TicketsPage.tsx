import ticketBadge from "@/shared/assets/icons/ticket-badge.svg";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "@/entities/session";
import { useRegistrations, type Registration } from "@/entities/registration";
import { getEvent, formatEventDate, formatEventTime } from "@/entities/event";
import { routes, eventDetailsPath } from "@/shared/routes";
import { Button, ButtonLink } from "@/shared/ui/button";
import { EventList, ScreenHeader } from "@/shared/ui/event-screen";
import { TicketsScreen } from "./TicketsPage.styles";

const tabs = [
  { id: "confirmed", name: "Активные" },
  { id: "cancelled", name: "Отмененные" },
] as const;

function Ticket({ record }: { record: Registration }) {
  const id = record.event_id;
  const query = useQuery({
    queryKey: ["public-event", id],
    enabled: !!id,
    queryFn: ({ signal }) => getEvent(id!, signal),
  });
  const event = query.data;
  const missing =
    !id || (isAxiosError(query.error) && query.error.response?.status === 404);
  return (
    <article className="ea-ticket">
      <header>
        <span>
          {record.status === "confirmed"
            ? "Запись подтверждена"
            : "Запись отменена"}
        </span>
        <div>
          <h2>
            {event?.title ||
              (missing ? "Событие недоступно" : "Запись на мероприятие")}
          </h2>
          <p>{event?.venue.name}</p>
        </div>
      </header>
      <div className="ticket-body">
        <dl>
          <div>
            <dt>Дата и время</dt>
            <dd>
              {event
                ? formatEventDate(event) +
                  ", " +
                  formatEventTime(event.startsAt, event.timezone)
                : "—"}
            </dd>
          </div>
          <div>
            <dt>Номер записи</dt>
            <dd title={record.id}>{record.id}</dd>
          </div>
          <div>
            <dt>Место</dt>
            <dd>{event?.venue.address || "—"}</dd>
          </div>
        </dl>
        <footer>
          {record.confirmed_at && (
            <span>
              Оформлен{" "}
              {new Date(record.confirmed_at).toLocaleDateString("ru-RU")}
            </span>
          )}
          {event && <Link to={eventDetailsPath(event.id)}>Подробнее</Link>}
        </footer>
        {query.isError && !missing && (
          <Button onClick={() => query.refetch()}>Повторить загрузку</Button>
        )}
      </div>
    </article>
  );
}
export function TicketsPage() {
  const { user, isLoading, error } = useAuth();
  const query = useRegistrations(user?.participant ? user.id : undefined);
  const [tab, setTab] = useState<Registration["status"]>("confirmed");
  const visible = query.data?.filter((record) => record.status === tab);
  function renderTickets() {
    if (isLoading) return <p>Проверяем сессию…</p>;
    if (error) return <p role="alert">{error}</p>;
    if (!user)
      return (
        <ButtonLink to={routes.login} state={{ tickets: true }}>
          Войти для просмотра билетов
        </ButtonLink>
      );
    if (!user.participant) return <p>Билеты доступны участникам.</p>;
    if (query.isPending) return <p>Загружаем билеты…</p>;
    if (query.isError)
      return (
        <>
          <p role="alert">Не удалось загрузить билеты</p>
          <Button onClick={() => query.refetch()}>Повторить</Button>
        </>
      );
    if (visible?.length)
      return visible.map((record) => (
        <Ticket key={record.id} record={record} />
      ));
    return (
      <section className="ticket-empty">
        <p>
          {tab === "confirmed"
            ? "У вас пока нет активных билетов."
            : "Отменённых билетов пока нет."}
        </p>
        {tab === "confirmed" && (
          <ButtonLink to={routes.explore}>Найти событие</ButtonLink>
        )}
      </section>
    );
  }

  return (
    <TicketsScreen>
      <ScreenHeader>
        <div>
          <Link aria-label="Назад к обзору" to={routes.explore}>
            ←
          </Link>
          <h1>Мои билеты</h1>
        </div>
        <section>
          <div>
            Активных билетов
            <strong>
              {query.data?.filter((r) => r.status === "confirmed").length ??
                "—"}
            </strong>
          </div>
          <img src={ticketBadge} alt="" width={54} height={54} />
        </section>
      </ScreenHeader>
      <nav aria-label="Статус билета">
        {tabs.map((item) => (
          <button
            type="button"
            key={item.id}
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
          >
            {item.name}
          </button>
        ))}
      </nav>
      <EventList>{renderTickets()}</EventList>
    </TicketsScreen>
  );
}
