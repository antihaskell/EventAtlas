import { EventRegistration } from "./EventRegistration";
import { useAuth } from "@/entities/session";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { routes } from "@/shared/routes";
import {
  getEvent,
  formatEventDate,
  formatEventTime,
  formatEventPrice,
} from "@/entities/event";
import { DetailsScreen } from "./EventDetailsPage.styles";
import { Link, useParams } from "react-router-dom";
import { ButtonLink } from "@/shared/ui/button";

export function EventDetailsPage() {
  const { user } = useAuth();
  const { id } = useParams();

  const query = useQuery({
    queryKey: ["public-event", id],
    queryFn: ({ signal }) => getEvent(id!, signal),
    enabled: !!id,
  });
  if (query.isPending) return <p>Загружаем событие…</p>;
  if (
    query.isError &&
    !(isAxiosError(query.error) && query.error.response?.status === 404)
  )
    return (
      <p role="alert">
        Не удалось загрузить событие.{" "}
        <button onClick={() => query.refetch()}>Повторить</button>
      </p>
    );
  const event = query.data;

  if (!event)
    return (
      <section>
        <h1>Событие не найдено</h1>
        <p>Возможно, событие уже завершилось.</p>
        <ButtonLink to={routes.explore}>К событиям</ButtonLink>
      </section>
    );

  return (
    <DetailsScreen>
      <header className="stage">
        <Link
          className="back"
          aria-label="Назад к событиям"
          to={routes.explore}
        >
          ←
        </Link>
        <div>
          <p>
            <span>{event.category}</span> <span>{formatEventPrice(event)}</span>
          </p>
          <h1>{event.title}</h1>
        </div>
      </header>
      <section>
        <h2>Детали события</h2>
        <dl>
          <div>
            <dt>Дата и время</dt>
            <dd>
              {formatEventDate(event)}
              <br />
              {formatEventTime(event.startsAt, event.timezone)} —{" "}
              {formatEventTime(event.endsAt, event.timezone)}
            </dd>
          </div>
          <div>
            <dt>Место</dt>
            <dd>
              {event.venue.name}
              <br />
              {event.venue.address}
            </dd>
          </div>
          <div>
            <dt>Цена</dt>
            <dd>{formatEventPrice(event, "Бесплатный вход")}</dd>
          </div>
        </dl>
      </section>
      {event.description && (
        <section>
          <h2>Описание</h2>
          <p>{event.description}</p>
        </section>
      )}
      <section>
        <h2>Локация</h2>
        <p>{event.venue.address}</p>
        <ButtonLink to={routes.explore} variant="secondary">
          Открыть карту
        </ButtonLink>
      </section>
      <footer>
        <EventRegistration
          key={event.id + (user?.id ?? "guest")}
          event={event}
        />
      </footer>
    </DetailsScreen>
  );
}
