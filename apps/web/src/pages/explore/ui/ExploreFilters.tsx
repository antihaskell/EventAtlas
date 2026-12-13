import { useRef, useState } from "react";
import { Chip, Sheet, Trigger } from "./ExploreFilters.styles";
import type { EventItem } from "@/entities/event";
import { defaultFilters, type Filters } from "./filters";

const dates = ["Сегодня", "Завтра", "На этой неделе", "Выбрать даты"];
const locations = {
  near: "Рядом со мной",
  metro: "По станции метро",
  district: "По району",
};

export function ExploreFilters({
  value,
  categories,
  events,
  onApply,
}: {
  value: Filters;
  categories: string[];
  events: EventItem[];
  onApply: (value: Filters) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(value);
  function options(key: "price" | "date", values: string[]) {
    return values.map((item) => (
      <Chip
        className={item === "Бесплатно" ? "free" : undefined}
        key={item}
        type="button"
        aria-pressed={draft[key] === item}
        onClick={() => setDraft({ ...draft, [key]: item })}
      >
        {item}
      </Chip>
    ));
  }
  return (
    <>
      <Trigger
        aria-label="Фильтры"
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setDraft(value);
          dialog.current?.showModal();
        }}
      />
      <Sheet ref={dialog} aria-labelledby="filters-title">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onApply(draft);
            dialog.current?.close();
          }}
        >
          <header>
            <h2 id="filters-title">Фильтры</h2>
            <Chip
              type="button"
              aria-label="Закрыть"
              onClick={() => dialog.current?.close()}
            >
              x
            </Chip>
          </header>
          <div className="group">
            <fieldset>
              <legend>Дата и время</legend>
              <section>{options("date", dates)}</section>
              {draft.date === "Выбрать даты" && (
                <section>
                  <label>
                    С
                    <input
                      type="date"
                      value={draft.from}
                      max={draft.to || undefined}
                      onChange={(e) =>
                        setDraft({ ...draft, from: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    По
                    <input
                      type="date"
                      value={draft.to}
                      min={draft.from || undefined}
                      onChange={(e) =>
                        setDraft({ ...draft, to: e.target.value })
                      }
                    />
                  </label>
                </section>
              )}
            </fieldset>
          </div>
          <div className="group">
            <fieldset>
              <legend>Цена</legend>
              <section className="prices">
                {options("price", ["Бесплатно", "Платные", "Все"])}
              </section>
              <p className="sub">Диапазон цен</p>
              <div className="bounds">
                <input
                  aria-label="Цена от"
                  placeholder="От"
                  type="number"
                  min="0"
                  max={draft.max || undefined}
                  value={draft.min}
                  onChange={(e) => setDraft({ ...draft, min: e.target.value })}
                />
                <span aria-hidden="true">—</span>

                <input
                  type="number"
                  aria-label="Цена до"
                  placeholder="До"
                  min={draft.min || 0}
                  value={draft.max}
                  onChange={(e) => setDraft({ ...draft, max: e.target.value })}
                />
              </div>
            </fieldset>
          </div>
          <div className="group">
            <fieldset>
              <legend>Категории</legend>
              <section>
                {categories.map((c) => (
                  <Chip
                    className="category"
                    key={c}
                    type="button"
                    aria-pressed={draft.categories.includes(c)}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        categories: draft.categories.includes(c)
                          ? draft.categories.filter((x) => x !== c)
                          : [...draft.categories, c],
                      })
                    }
                  >
                    {c}
                  </Chip>
                ))}
              </section>
            </fieldset>
          </div>
          {events.some((e) => e.venue.metro || e.venue.district) && (
            <div className="group location">
              <fieldset>
                <legend>Локация</legend>
                <section className="places">
                  {Object.entries(locations).map(([mode, label]) => (
                    <Chip
                      key={mode}
                      type="button"
                      aria-pressed={draft.location === mode}
                      onClick={() =>
                        setDraft({ ...draft, location: mode, area: "" })
                      }
                    >
                      {label}
                    </Chip>
                  ))}
                </section>
                {draft.location !== "near" && (
                  <select
                    className="extra"
                    aria-label="Место поиска"
                    value={draft.area}
                    onChange={(e) =>
                      setDraft({ ...draft, area: e.target.value })
                    }
                  >
                    <option value="">Все</option>
                    {[
                      ...new Set(
                        events.map((e) =>
                          draft.location === "metro"
                            ? e.venue.metro
                            : e.venue.district
                        )
                      ),
                    ].map((area) => (
                      <option key={area}>{area}</option>
                    ))}
                  </select>
                )}
              </fieldset>
            </div>
          )}
          {events.some((e) => e.distanceKm != null) && (
            <fieldset className="radius">
              <legend>Радиус поиска</legend>
              <input
                aria-label="Радиус поиска"
                aria-valuetext={(draft.radius || 20) + " км"}
                type="range"
                min="1"
                max="20"
                value={draft.radius || 20}
                onChange={(e) => setDraft({ ...draft, radius: e.target.value })}
              />
              <div className="scale">
                <span>1 км</span>
                <span>{draft.radius || 5} км</span>
                <span>20 км</span>
              </div>
            </fieldset>
          )}
          <footer>
            <Chip type="button" onClick={() => setDraft(defaultFilters)}>
              Сбросить
            </Chip>
            <Chip type="submit">Применить</Chip>
          </footer>
        </form>
      </Sheet>
    </>
  );
}
