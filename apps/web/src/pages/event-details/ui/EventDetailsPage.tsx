import { routes } from "@/shared/routes";
import {
  demoEvents,
  formatEventDate,
  formatEventTime,
  formatEventPrice,
} from "@/entities/event";
import { useParams } from "react-router-dom";
import { Button, ButtonLink } from "@/shared/ui/button";

export function EventDetailsPage() {
  const { id } = useParams();

  const event = demoEvents.find((item) => item.id === id);

  if (!event)
    return (
      <section>
        <h1>Событие не найдено</h1>
        <p>Возможно, событие уже завершилось.</p>
        <ButtonLink to={routes.explore}>К событиям</ButtonLink>
      </section>
    );

  return (
    <article className="detailsPage">
      <header className="eventHero">
        <ButtonLink to={routes.explore} variant="ghost">
          Назад к событиям
        </ButtonLink>
        <p>{event.category}</p>
        <h1>{event.title}</h1>
      </header>
      <section>
        <h2>Детали события</h2>
        <dl>
          <dt>Дата</dt>
          <dd>{formatEventDate(event)}</dd>
          <dt>Время</dt>
          <dd>
            {formatEventTime(event.startsAt, event.timezone)} —{" "}
            {formatEventTime(event.endsAt, event.timezone)}
          </dd>
          <dt>Цена</dt>
          <dd>{formatEventPrice(event, "Бесплатный вход")}</dd>
          <dt>Оценка</dt>
          <dd>{event.rating} из 5</dd>
        </dl>
      </section>
      <section>
        <h2>Место проведения</h2>
        <p>{event.venue.name}</p>
        <p>{event.venue.address}</p>
        <p>{event.distanceKm} км от вас</p>
        <ButtonLink to={routes.explore} variant="secondary">
          Открыть карту событий
        </ButtonLink>
      </section>
      <footer>
        <Button disabled>Зарегистрироваться</Button>
      </footer>
    </article>
  );
}
