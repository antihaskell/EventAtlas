import { useParams } from "react-router-dom";
import { Button, ButtonLink } from "../../components/Button";

export function EventScreen() {
  const { id } = useParams();

  if (id !== "indie-rock")
    return (
      <section>
        <h1>Событие не найдено</h1>
        <p>Возможно, событие уже завершилось.</p>
        <ButtonLink to="/explore">К событиям</ButtonLink>
      </section>
    );

  return (
    <article className="detailsPage">
      <header className="eventHero">
        <ButtonLink to="/explore" variant="ghost">
          Назад к событиям
        </ButtonLink>
        <p>Музыка</p>
        <h1>Концерт: Indie Rock Night</h1>
      </header>
      <section>
        <h2>Детали события</h2>
        <dl>
          <dt>Дата</dt>
          <dd>28 марта 2026</dd>
          <dt>Время</dt>
          <dd>20:00 — 23:30</dd>
          <dt>Цена</dt>
          <dd>Бесплатный вход</dd>
          <dt>Оценка</dt>
          <dd>4.8 из 5</dd>
        </dl>
      </section>
      <section>
        <h2>Место проведения</h2>
        <p>Клуб «16 Тонн»</p>
        <p>Москва, ул. Пресненский Вал, 6с2</p>
        <p>1.2 км от вас</p>
        <ButtonLink to="/explore" variant="secondary">
          Открыть карту событий
        </ButtonLink>
      </section>
      <footer>
        <Button disabled>Зарегистрироваться</Button>
      </footer>
    </article>
  );
}
