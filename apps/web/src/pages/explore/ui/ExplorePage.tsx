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

import { EventCard, demoEvents } from "@/entities/event";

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
  const events = demoEvents.filter(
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
    <>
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
          style={{ width: "100%" }}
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
          categories={[...new Set(demoEvents.map((e) => e.category))]}
          value={filters}
          onApply={setFilters}
        />
      </SearchRow>
      {events.length === 0 && <p role="status">Событий не найдено</p>}
      <Tabs
        tabs={[
          {
            id: "map",
            name: "Карта",
            content: (
              <section id="event-map">
                <h2>Карта событий</h2>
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
              <section id="event-list">
                <h2>Список событий</h2>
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
    </>
  );
}
