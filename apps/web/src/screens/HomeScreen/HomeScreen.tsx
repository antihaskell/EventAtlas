import styled from "styled-components";
import { MapWidget } from "../../components/Map";
import { Button, IconButton } from "../../components/Button";
import { EventCard } from "../../components/EventCard";

const ScreenHeader = styled.header`
  background-color: #ffffff;
  padding: 5px 10px;
`;

const ScreenHeaderInner = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

  & > :last-child {
    margin-left: auto;
  }
`;

const MapContainer = styled.div`
  height: 450px;
  width: 100%;
`;

const LogoWrapper = styled.span`
  background-color: #5247f5;
  display: inline-block;
  padding: 7px;
  border-radius: 11px;
  width: 34px;
  height: 34px;
  text-align: center;
`;

const TextWrapper = styled.h1`
  font-size: 18px;
`;

export function HomeScreen() {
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
        <p>Найдено событий: 1</p>
        <MapContainer>
          <MapWidget
            variant="positron"
            events={[
              {
                id: 1,
                iconUrl: "/icons/logo_inverted.svg",
                coords: { latitude: 55.810254, longitude: 37.498375 },
              },
            ]}
          />
        </MapContainer>
        <section aria-label="Ближайшее событие">
          <EventCard />
        </section>
      </section>

      <section id="event-list">
        <h2>Список событий</h2>
        <ul>
          <li>
            <EventCard />
          </li>
        </ul>
      </section>
    </>
  );
}
