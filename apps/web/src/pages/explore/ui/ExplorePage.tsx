import { ExploreScreen } from "./ExplorePage.styles";
import { useQuery } from "@tanstack/react-query";
import { ExploreFilters } from "./ExploreFilters";
import { defaultFilters, matchesFilters } from "./filters";
import { useState } from "react";
import {
  SearchRow,
  ScreenHeader,
  ScreenHeaderInner,
  MapContainer,
  LogoWrapper,
  Title,
  SmallText,
} from "./ExplorePage.styles";

import { EventsMap } from "@/widgets/events-map";

import { EventCard, getEvents } from "@/entities/event";

import { IconButton } from "@/shared/ui/button";
import { Tabs } from "@/shared/ui/tabs";
import { Search } from "@/shared/ui/search-input";

type ViewState = "map" | "list";
type SearchState = string;

export function ExplorePage() {
  const [view, setView] = useState<ViewState>("map");
  const [searchValue, setSearchValue] = useState<SearchState>("");

  const [filters, setFilters] = useState(defaultFilters);
  const query = searchValue.trim().toLocaleLowerCase();
  const catalog = useQuery({
    queryKey: ["public-events"],
    queryFn: ({ signal }) => getEvents(signal),
  });
  const allEvents = catalog.data ?? [];
  const events = allEvents.filter(
    (event) =>
      matchesFilters(event, filters) &&
      [event.title, event.category, event.venue.name].some((text) =>
        text.toLocaleLowerCase().includes(query)
      )
  );
  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
  };

  return (
    <ExploreScreen>
      <ScreenHeader>
        <ScreenHeaderInner>
          <LogoWrapper>
            <img src="/icons/Logo.svg" alt="" />
          </LogoWrapper>
          <div>
            <Title>EventAtlas</Title>
            <SmallText>Москва, Центр</SmallText>
          </div>
          <IconButton aria-label="Уведомления" variant="primary" disabled>
            <img src="/icons/Notifications.svg" alt="" />
          </IconButton>
        </ScreenHeaderInner>
      </ScreenHeader>

      <SearchRow>
        <form
          onSubmit={(e) => e.preventDefault()}
          role="search"
          aria-label="Поиск событий"
        >
          <Search
            id="event-search"
            name="query"
            placeholder="Поиск событий"
            value={searchValue}
            onChange={handleSearchInput}
          />
        </form>

        <ExploreFilters
          events={allEvents}
          categories={[...new Set(allEvents.map((e) => e.category))]}
          value={filters}
          onApply={setFilters}
        />
      </SearchRow>
      {catalog.isPending && <p role="status">Загружаем события…</p>}
      {catalog.isError && (
        <p role="alert">
          Не удалось загрузить события.{" "}
          <button onClick={() => catalog.refetch()}>Повторить</button>
        </p>
      )}
      {catalog.isSuccess && events.length === 0 && (
        <p role="status">Событий не найдено</p>
      )}
      <Tabs
        tabs={[
          {
            id: "map",
            name: "Карта",
            content: (
              <section id="event-map" aria-label="Карта событий">
                <MapContainer>
                  <EventsMap events={events} />
                </MapContainer>
              </section>
            ),
          },
          {
            id: "list",
            name: "Список",
            content: (
              <section id="event-list" aria-label="Список событий">
                {events.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </section>
            ),
          },
        ]}
        activeID={view}
        onChange={(id) => setView(id)}
      />
    </ExploreScreen>
  );
}
