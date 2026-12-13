import { MapFrame } from "./Organizer.styles";
import { BaseMap } from "@/shared/ui/map";
import { Marker } from "react-map-gl/maplibre";
import { validateEvent } from "../validation";
import { useState, type SubmitEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "@/shared/api";
import { getCategories } from "@/entities/category";
import { type OrganizerEvent, errorText, statuses } from "../model";

type Props = { base: string; editable: boolean; canPublish: boolean };
type Draft = { event: OrganizerEvent; etag: string };
function localTime(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
export function EventEditor(props: Props) {
  const { id } = useParams();
  const query = useQuery({
    queryKey: ["organizer-event", props.base, id],
    enabled: !!id,
    refetchOnWindowFocus: false,
    queryFn: async ({ signal }) => {
      const response = await api.get<OrganizerEvent>(props.base + "/" + id, {
        signal,
      });
      return { event: response.data, etag: String(response.headers.etag) };
    },
  });
  if (id && query.isPending) return <p>Загружаем мероприятие…</p>;
  if (id && query.isError) return <p role="alert">{errorText(query.error)}</p>;
  if (!id && !props.editable) return <p>Создание черновиков недоступно.</p>;
  return <EditorForm key={id || "new"} {...props} initial={query.data} />;
}

function EditorForm({
  base,
  editable,
  canPublish,
  initial,
}: Props & { initial?: Draft }) {
  const [saved, setSaved] = useState(initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const cache = useQueryClient();
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });
  const cities = useQuery({
    queryKey: ["cities"],
    queryFn: async () =>
      (await api.get<{ id: string; name: string }[]>("/locations/cities")).data,
  });
  const event = initial?.event;
  const [lon, setLon] = useState(
    String(event?.place?.location?.coordinates[0] ?? "")
  );
  const [lat, setLat] = useState(
    String(event?.place?.location?.coordinates[1] ?? "")
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const marked =
    lon !== "" &&
    lat !== "" &&
    Math.abs(Number(lon)) <= 180 &&
    Math.abs(Number(lat)) <= 90;
  function field(name: string) {
    return {
      name,
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? "error-" + name : undefined,
    };
  }
  function message(name: string) {
    return (
      errors[name] && (
        <span className="field-error" id={"error-" + name}>
          {errors[name]}
        </span>
      )
    );
  }
  const locked = !editable || (!!event && event.status !== "draft");
  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const publish =
      (e.nativeEvent as SubmitEventNative).submitter?.getAttribute("value") ===
      "publish";
    const fields = new FormData(form);
    const result = validateEvent(fields, publish);
    setError("");
    if (!result.success) {
      const messages: Record<string, string> = {};
      for (const issue of result.error.issues)
        messages[String(issue.path[0])] ??= issue.message;
      setErrors(messages);
      const first = form.elements.namedItem(Object.keys(messages)[0]);
      if (first instanceof HTMLElement) first.focus();
      return;
    }
    setErrors({});
    const text = (key: string) => String(fields.get(key) || "").trim();
    const timestamp = (key: string) =>
      text(key) ? new Date(text(key)).toISOString() : null;
    const body = {
      title: text("title") || null,
      description: text("description") || null,
      category_id: text("category") || null,
      starts_at: timestamp("starts"),
      ends_at: timestamp("ends"),
      timezone:
        event?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      place: {
        name: text("place") || null,
        address: text("address") || null,
        city_id: text("city") || null,
        location:
          text("lon") && text("lat")
            ? {
                type: "Point",
                coordinates: [Number(text("lon")), Number(text("lat"))],
              }
            : null,
      },
      participation: {
        mode: "free_registration",
        capacity: Number(text("capacity")) || null,
      },
    };
    setPending(true);
    setError("");
    try {
      const result = saved
        ? await api.patch<OrganizerEvent>(base + "/" + saved.event.id, body, {
            headers: { "If-Match": saved.etag },
          })
        : await api.post<OrganizerEvent>(base, body);
      const draft = { event: result.data, etag: String(result.headers.etag) };
      setSaved(draft);
      await cache.invalidateQueries({ queryKey: ["organizer-events", base] });
      if (publish)
        await api.post(base + "/" + draft.event.id + "/publish", null, {
          headers: { "If-Match": draft.etag },
        });
      await cache.invalidateQueries({ queryKey: ["organizer-events", base] });
      cache.removeQueries({
        queryKey: ["organizer-event", base, draft.event.id],
        type: "inactive",
      });
      navigate("/organizer/events");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setPending(false);
    }
  }
  let title = "Новое событие";
  if (locked) title = "Мероприятие";
  else if (saved) title = "Редактирование события";

  return (
    <>
      <Link to="/organizer/events">← Мои события</Link>
      <h1>{title}</h1>
      {saved && <p>{statuses[saved.event.status] || saved.event.status}</p>}
      <form
        noValidate
        onSubmit={submit}
        onChange={(e) => {
          const target = e.target;
          if (target instanceof HTMLElement && target.hasAttribute("name")) {
            const name = target.getAttribute("name")!;
            if (errors[name]) setErrors({ ...errors, [name]: "" });
          }
        }}
      >
        <fieldset disabled={locked || pending}>
          <legend>Основная информация</legend>
          <label>
            Название
            <input
              {...field("title")}
              defaultValue={event?.title || ""}
              maxLength={200}
            />
            {message("title")}
          </label>
          <label>
            Описание
            <textarea
              {...field("description")}
              rows={4}
              defaultValue={event?.description || ""}
            />
            {message("description")}
          </label>
          <label>
            Категория
            <select
              {...field("category")}
              key={categories.dataUpdatedAt}
              defaultValue={event?.category_id || ""}
            >
              <option value="">Выберите категорию</option>
              {categories.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {message("category")}
          </label>
        </fieldset>
        <fieldset disabled={locked || pending}>
          <legend>Дата и время</legend>
          <p>
            Часовой пояс ввода —{" "}
            {Intl.DateTimeFormat().resolvedOptions().timeZone}
          </p>
          <label>
            Начало
            <input
              type="datetime-local"
              {...field("starts")}
              defaultValue={localTime(event?.starts_at)}
            />
            {message("starts")}
          </label>
          <label>
            Окончание
            <input
              type="datetime-local"
              {...field("ends")}
              defaultValue={localTime(event?.ends_at)}
            />
            {message("ends")}
          </label>
        </fieldset>
        <fieldset disabled={locked || pending}>
          <legend>Место проведения</legend>
          <label>
            Город
            <select
              {...field("city")}
              key={cities.dataUpdatedAt}
              defaultValue={event?.place?.city_id || ""}
            >
              <option value="">Выберите город</option>
              {cities.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {message("city")}
          </label>
          <label>
            Площадка
            <input
              {...field("place")}
              defaultValue={event?.place?.name || ""}
            />
            {message("place")}
          </label>
          <label>
            Адрес
            <input
              {...field("address")}
              defaultValue={event?.place?.address || ""}
            />
            {message("address")}
          </label>
          <p>Выберите точку на карте или введите координаты ниже.</p>
          <MapFrame>
            <BaseMap
              initialViewState={{
                longitude: event?.place?.location?.coordinates[0] ?? 37.6177,
                latitude: event?.place?.location?.coordinates[1] ?? 55.7559,
                zoom: 12,
              }}
              onClick={
                locked || pending
                  ? undefined
                  : (e) => {
                      setLon(e.lngLat.wrap().lng.toFixed(6));
                      setLat(e.lngLat.lat.toFixed(6));
                      setErrors({ ...errors, lon: "", lat: "" });
                    }
              }
            >
              {marked && (
                <Marker longitude={Number(lon)} latitude={Number(lat)} />
              )}
            </BaseMap>
          </MapFrame>
          <label>
            Долгота
            <input
              type="number"
              step="any"
              min="-180"
              max="180"
              {...field("lon")}
              value={lon}
              onChange={(e) => setLon(e.target.value)}
            />
            {message("lon")}
          </label>
          <label>
            Широта
            <input
              type="number"
              step="any"
              min="-90"
              max="90"
              {...field("lat")}
              value={lat}
              onChange={(e) => setLat(e.target.value)}
            />
            {message("lat")}
          </label>
        </fieldset>
        <fieldset disabled={locked || pending}>
          <legend>Бесплатная регистрация</legend>
          <label>
            Количество мест
            <input
              {...field("capacity")}
              type="number"
              min="1"
              defaultValue={event?.participation?.capacity ?? ""}
            />
            {message("capacity")}
          </label>
        </fieldset>
        {(categories.isError || cities.isError) && (
          <p role="alert">Не удалось загрузить справочники.</p>
        )}
        {error && <p role="alert">{error}</p>}
        {!locked && (
          <footer>
            <button disabled={pending || !categories.data || !cities.data}>
              Сохранить черновик
            </button>
            {canPublish && (
              <button
                value="publish"
                disabled={pending || !categories.data || !cities.data}
              >
                Опубликовать
              </button>
            )}
          </footer>
        )}
      </form>
    </>
  );
}
type SubmitEventNative = globalThis.SubmitEvent;
