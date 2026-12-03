import {
  ScreenHeader,
  ScreenHeaderInner,
  MapContainer,
  LogoWrapper,
  TextWrapper,
} from "./ExplorePage.styles";
import { EventsMap } from "@/widgets/events-map";
import { Button, IconButton } from "@/shared/ui/button";
import { EventCard, demoEvents } from "@/entities/event";

export function ExplorePage() {
  return (
    <>
      <ScreenHeader>
        <ScreenHeaderInner>
          <LogoWrapper>
            <img src="/icons/Logo.svg" alt="" />
          </LogoWrapper>
          <TextWrapper>EventAtlas</TextWrapper>
          <IconButton aria-label="Уведомления" variant="primary" disabled>
            <img src="/icons/Notifications.svg" alt="" />
          </IconButton>
        </ScreenHeaderInner>
        <p>Москва, Центр</p>
      </ScreenHeader>

      <form role="search" aria-label="Поиск событий">
        <label htmlFor="event-search">Поиск событий</label>
        <input
          id="event-search"
          name="query"
          type="search"
          placeholder="Название, место или категория"
        />
        <Button type="submit" disabled>
          Найти
        </Button>
        <Button type="reset" variant="ghost">
          Очистить
        </Button>
      </form>

      <details>
        <summary>Фильтры</summary>
        <form aria-label="Фильтры событий">
          <fieldset>
            <legend>Дата и время</legend>
            <label htmlFor="event-date">Когда</label>
            <select id="event-date" name="date" defaultValue="all">
              <option value="all">Все даты</option>
              <option value="today">Сегодня</option>
              <option value="tomorrow">Завтра</option>
            </select>
          </fieldset>
          <fieldset>
            <legend>Цена</legend>
            <label htmlFor="event-price">Тип входа</label>
            <select id="event-price" name="price" defaultValue="all">
              <option value="all">Все</option>
              <option value="free">Бесплатно</option>
              <option value="paid">Платные</option>
            </select>
            <label htmlFor="event-min-price">Цена от, ₽</label>
            <input
              id="event-min-price"
              name="minPrice"
              type="number"
              min="0"
              placeholder="0"
            />
            <label htmlFor="event-max-price">Цена до, ₽</label>
            <input
              id="event-max-price"
              name="maxPrice"
              type="number"
              min="0"
              placeholder="Без ограничений"
            />
          </fieldset>
          <fieldset>
            <legend>Категория</legend>
            <label htmlFor="event-category">Категория события</label>
            <select id="event-category" name="category" defaultValue="">
              <option value="">Все категории</option>
              <option value="music">Музыка</option>
              <option value="theatre">Театр</option>
              <option value="sport">Спорт</option>
              <option value="technology">Технологии</option>
              <option value="food">Еда</option>
              <option value="art">Искусство</option>
            </select>
          </fieldset>
          <fieldset>
            <legend>Радиус поиска</legend>
            <label>
              <input type="radio" name="radius" value="1" />1 км
            </label>
            <label>
              <input type="radio" name="radius" value="5" />5 км
            </label>
            <label>
              <input type="radio" name="radius" value="20" defaultChecked />
              20 км
            </label>
          </fieldset>
          <Button type="reset" variant="secondary">
            Сбросить
          </Button>
          <Button type="submit" disabled>
            Применить
          </Button>
        </form>
      </details>

      <nav aria-label="Вид событий">
        <a href="#event-map">Карта</a>
        <a href="#event-list">Список</a>
      </nav>

      <section id="event-map">
        <h2>Карта событий</h2>
        <p>Найдено событий: {demoEvents.length}</p>
        <MapContainer>
          <EventsMap events={demoEvents} />
        </MapContainer>
        <section aria-label="Ближайшее событие">
          {demoEvents[0] && (
            <EventCard
              event={demoEvents[0]}
              actions={
                <Button variant="ghost" disabled>
                  В избранное
                </Button>
              }
            />
          )}
        </section>
      </section>

      <section id="event-list">
        <h2>Список событий</h2>
        <ul>
          {demoEvents.map((event) => (
            <li key={event.id}>
              <EventCard
                event={event}
                actions={
                  <Button variant="ghost" disabled>
                    В избранное
                  </Button>
                }
              />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
