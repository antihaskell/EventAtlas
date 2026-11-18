import { Link } from "react-router-dom";
import { Button, ButtonLink } from "../Button";

export function EventCard() {
  return (
    <article>
      <header>
        <p>Музыка</p>
        <h3>
          <Link to="/events/indie-rock">Концерт: Indie Rock Night</Link>
        </h3>
      </header>
      <dl>
        <dt>Дата и время</dt>
        <dd>Сегодня, 20:00</dd>
        <dt>Место</dt>
        <dd>Клуб «16 Тонн»</dd>
        <dt>Расстояние</dt>
        <dd>1.2 км</dd>
        <dt>Цена</dt>
        <dd>Бесплатно</dd>
        <dt>Оценка</dt>
        <dd>4.8 из 5</dd>
      </dl>
      <footer>
        <ButtonLink to="/events/indie-rock" variant="secondary">
          Подробнее
        </ButtonLink>
        <Button variant="ghost" disabled>
          В избранное
        </Button>
      </footer>
    </article>
  );
}
