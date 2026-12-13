import { useState } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/entities/session";
import { api } from "@/shared/api";
import { routes } from "@/shared/routes";
import { EventEditor } from "./EventEditor";
import { Workspace } from "./Organizer.styles";
import { errorText, statuses, type OrganizerEvent } from "../model";

function Events({
  base,
  editable,
}: {
  base: string;
  editable: boolean;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const query = useQuery({
    queryKey: ["organizer-events", base],
    queryFn: async ({ signal }) =>
      (await api.get<{ items: OrganizerEvent[] }>(base, { signal })).data.items,
  });
  if (query.isPending) return <p>Загружаем события…</p>;
  if (query.isError)
    return (
      <p role="alert">
        {errorText(query.error)}{" "}
        <button onClick={() => query.refetch()}>Повторить</button>
      </p>
    );
  const events = query.data;
  const visible = events.filter(
    (e) =>
      (!status || status === e.status) &&
      (e.title || "Без названия")
        .toLocaleLowerCase()
        .includes(search.trim().toLocaleLowerCase())
  );
  return (
    <>
      <header>
        <h1>Мои события</h1>
        {editable && (
          <Link className="action" to="/organizer/events/new">
            Создать событие
          </Link>
        )}
      </header>
        <section className="tools">
          <input
            type="search"
            aria-label="Поиск событий"
            placeholder="Поиск по названию"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            aria-label="Статус"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Все статусы</option>
            {Object.entries(statuses).map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
        </section>
      <h2>События</h2>
      {visible.map((event) => (
        <article key={event.id}>
          <small>{statuses[event.status] || event.status}</small>
          <h3>{event.title || "Без названия"}</h3>
          {event.place?.name && <p>{event.place.name}</p>}
          <Link to={"/organizer/events/" + event.id}>
            {event.status === "draft" && editable
              ? "Продолжить редактирование"
              : "Открыть"}
          </Link>
        </article>
      ))}
      {!visible.length && (
        <p>
          {events.length
            ? "По этим условиям событий нет."
            : "У организации пока нет событий."}
        </p>
      )}
    </>
  );
}

export function OrganizerPage() {
  const { user, isLoading, error } = useAuth();
  if (isLoading) return <p>Проверяем доступ…</p>;
  if (error) return <p role="alert">{error}</p>;
  const org = user?.organizer;
  if (!org)
    return (
      <Workspace>
        <h1>Кабинет организатора</h1>
        <p>Для входа нужен аккаунт организатора.</p>
        <Link to={routes.login}>Войти</Link>
      </Workspace>
    );
  const base = "/organizers/" + org.id + "/events";
  return (
    <Workspace key={org.id}>
      <Routes>
        <Route
          index
          element={
            <Navigate to={routes.organizerEvents} replace />
          }
        />
        <Route
          path="events"
          element={<Events base={base} editable={org.can_edit_drafts} />}
        />
        <Route
          path="events/new"
          element={
            <EventEditor
              key="new"
              base={base}
              editable={org.can_edit_drafts}
              canPublish={org.can_publish}
            />
          }
        />
        <Route
          path="events/:id"
          element={
            <EventEditor
              base={base}
              editable={org.can_edit_drafts}
              canPublish={org.can_publish}
            />
          }
        />
        <Route path="*" element={<Navigate to={routes.organizerEvents} replace />} />
      </Routes>
    </Workspace>
  );
}
