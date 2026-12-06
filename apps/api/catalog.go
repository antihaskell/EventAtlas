package main

import (
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgconn"
)

const publicProjection = `jsonb_build_object('id',e.id,'title',e.title,'category_id',e.category_id,
 'starts_at',e.starts_at,'ends_at',e.ends_at,'timezone',e.timezone,'place',
 jsonb_build_object('name',e.place_name,'address',e.place_address,'city_id',e.city_id,'location',ST_AsGeoJSON(e.location)::jsonb),
 'price',jsonb_build_object('amount_minor',e.amount_minor,'currency',e.currency,'kind',e.price_kind),
 'participation_mode',e.participation_mode,'cover_url',NULL,'distance_m',NULL)`
const publicDetailProjection = publicProjection + ` || jsonb_build_object(
 'status',CASE WHEN e.status='published' AND e.ends_at<=now() THEN 'finished' ELSE e.status END,
 'description',e.description,'program',e.program,'organizer',jsonb_build_object('id',o.id,'public_name',o.public_name),
 'participation',CASE e.participation_mode
 WHEN 'external_purchase' THEN jsonb_build_object('mode',e.participation_mode,'purchase_url',e.purchase_url)
 WHEN 'walk_in' THEN jsonb_build_object('mode',e.participation_mode)
 ELSE jsonb_build_object('mode',e.participation_mode,'capacity',e.capacity,'registration_opens_at',e.registration_opens_at,
 'registration_closes_at',e.registration_closes_at,'registration_state',CASE
 WHEN e.status<>'published' OR e.registration_closes_at<=now() THEN 'closed'
 WHEN e.registration_opens_at>now() THEN 'not_open'
 WHEN e.capacity <= (SELECT count(*) FROM registrations r WHERE r.event_id=e.id AND r.status='confirmed') THEN 'full'
 ELSE 'open' END) END)`

type catalogFilter struct {
	q          string
	categories []string
	city       *string
}

func readFilters(r *http.Request) (catalogFilter, error) {
	q := r.URL.Query()
	f := catalogFilter{q: strings.TrimSpace(q.Get("q")), categories: q["category_id"]}
	if f.categories == nil {
		f.categories = []string{}
	}
	if len([]rune(f.q)) > 100 || (f.q != "" && len([]rune(f.q)) < 3) || len(f.categories) > 20 {
		return f, invalid("Проверьте фильтры каталога.")
	}
	for _, id := range f.categories {
		if !uuidPattern.MatchString(id) {
			return f, invalid("Проверьте ID категории.")
		}
	}
	if city := q.Get("city_id"); city != "" {
		if !uuidPattern.MatchString(city) {
			return f, invalid("Проверьте ID города.")
		}
		f.city = &city
	}
	return f, nil
}

const filters = ` WHERE ($1='' OR strpos(e.search_text,lower($1))>0)
 AND (cardinality($2::text[])=0 OR e.category_id::text=ANY($2::text[]))
 AND ($3::uuid IS NULL OR e.city_id=$3::uuid)`

type catalogCursor struct {
	Starts time.Time `json:"starts_at"`
	ID     string    `json:"id"`
}

func pageLimit(r *http.Request) (int, error) {
	value := r.URL.Query().Get("limit")
	if value == "" {
		return 20, nil
	}
	limit, err := strconv.Atoi(value)
	if err != nil || limit < 1 || limit > 100 {
		return 0, invalid("Лимит должен быть от 1 до 100.")
	}
	return limit, nil
}

func (a api) catalog(w http.ResponseWriter, r *http.Request) error {
	f, err := readFilters(r)
	if err != nil {
		return err
	}
	limit, err := pageLimit(r)
	if err != nil {
		return err
	}
	var from *time.Time
	var after *string
	if token := r.URL.Query().Get("cursor"); token != "" {
		data, err := base64.RawURLEncoding.DecodeString(token)
		var cursor catalogCursor
		if err != nil || json.Unmarshal(data, &cursor) != nil || cursor.Starts.IsZero() || !uuidPattern.MatchString(cursor.ID) {
			return problem{422, "invalid_cursor", "Некорректный курсор."}
		}
		from, after = &cursor.Starts, &cursor.ID
	}
	rows, err := jsonRows(r.Context(), a.db, `SELECT `+publicProjection+` FROM public_catalog_events e`+filters+
		` AND ($4::timestamptz IS NULL OR (e.starts_at,e.id)>($4::timestamptz,$5::uuid)) ORDER BY e.starts_at,e.id LIMIT $6`,
		f.q, f.categories, f.city, from, after, limit+1)
	if err != nil {
		return err
	}
	var next *string
	if len(rows) > limit {
		rows = rows[:limit]
		var cursor catalogCursor
		if err = json.Unmarshal(rows[limit-1], &cursor); err != nil {
			return err
		}
		data, err := json.Marshal(cursor)
		if err != nil {
			return err
		}
		value := base64.RawURLEncoding.EncodeToString(data)
		next = &value
	}
	send(w, 200, object{"items": rows, "next_cursor": next})
	return nil
}

func (a api) eventMap(w http.ResponseWriter, r *http.Request) error {
	f, err := readFilters(r)
	if err != nil {
		return err
	}
	parts := strings.Split(r.URL.Query().Get("bbox"), ",")
	if len(parts) != 4 {
		return invalid("Передайте bbox из четырёх координат.")
	}
	var bounds [4]float64
	for i, part := range parts {
		bounds[i], err = strconv.ParseFloat(strings.TrimSpace(part), 64)
		if err != nil {
			return invalid("Некорректный bbox.")
		}
	}
	if !validCoordinates(bounds[0], bounds[1]) || !validCoordinates(bounds[2], bounds[3]) || bounds[0] >= bounds[2] || bounds[1] >= bounds[3] {
		return invalid("Некорректные границы карты.")
	}
	rows, err := jsonRows(r.Context(), a.db, `SELECT jsonb_build_object('type','Feature','id',e.id,
 'geometry',ST_AsGeoJSON(e.location)::jsonb,'properties',jsonb_build_object('id',e.id,'title',e.title,
 'category_id',e.category_id,'starts_at',e.starts_at,'price',jsonb_build_object('amount_minor',e.amount_minor,
 'currency',e.currency,'kind',e.price_kind),'distance_m',NULL))
 FROM public_catalog_events e`+filters+` AND e.location::geometry && ST_MakeEnvelope($4,$5,$6,$7,4326)
 ORDER BY e.starts_at,e.id LIMIT 501`, f.q, f.categories, f.city, bounds[0], bounds[1], bounds[2], bounds[3])
	if err != nil {
		return err
	}
	overflow := len(rows) > 500
	if overflow {
		rows = []json.RawMessage{}
	}
	send(w, 200, object{"type": "FeatureCollection", "features": rows, "overflow": overflow})
	return nil
}

func (a api) eventDetail(w http.ResponseWriter, r *http.Request) error {
	id, err := pathID(r, "event_id")
	if err != nil {
		return err
	}
	var body json.RawMessage
	err = a.db.QueryRow(r.Context(), `SELECT `+publicDetailProjection+` FROM public_event_cards e
 JOIN organizers o ON o.id=e.organizer_id WHERE e.id=$1::uuid`, id).Scan(&body)
	if err == nil {
		send(w, 200, body)
	}
	return err
}

func (a api) register(w http.ResponseWriter, r *http.Request) error {
	who, err := a.actor(r)
	if err != nil {
		return err
	}
	id, err := pathID(r, "event_id")
	if err != nil {
		return err
	}
	key := r.Header.Get("Idempotency-Key")
	if !uuidPattern.MatchString(key) {
		return invalid("Передайте UUID в заголовке Idempotency-Key.")
	}
	var status int
	var body json.RawMessage
	err = a.db.QueryRow(r.Context(), `SELECT http_status,body FROM p1_change_registration($1::uuid,'register',$2::uuid,$3::uuid)`, who.id, id, key).Scan(&status, &body)
	if err != nil {
		var p *pgconn.PgError
		if errors.As(err, &p) && p.Code == "P1000" {
			switch p.Message {
			case "not_found":
				return missing
			case "participant_profile_required":
				return problem{403, p.Message, "Для записи нужен профиль участника."}
			case "event_full":
				return problem{409, p.Message, "Свободных мест больше нет."}
			case "registration_closed":
				return problem{409, p.Message, "Запись закрыта."}
			case "idempotency_key_conflict":
				return problem{409, p.Message, "Ключ уже использован для другой операции."}
			case "validation_failed":
				return invalid("Проверьте запрос записи.")
			}
		}
		return err
	}
	send(w, status, body)
	return nil
}

const registrationRows = `SELECT jsonb_build_object('id',r.id,'event_id',e.id,'status',r.status,
 'confirmed_at',r.confirmed_at,'cancelled_at',r.cancelled_at,'cancel_reason',r.cancel_reason)
 FROM registrations r JOIN participant_profiles p ON p.id=r.participant_profile_id
 LEFT JOIN public_event_cards e ON e.id=r.event_id WHERE p.account_id=$1::uuid`

func (a api) myRegistrations(w http.ResponseWriter, r *http.Request) error {
	who, err := a.actor(r)
	if err != nil {
		return err
	}
	rows, err := jsonRows(r.Context(), a.db, registrationRows+` ORDER BY r.confirmed_at DESC,r.id LIMIT 100`, who.id)
	if err == nil {
		send(w, 200, object{"items": rows, "next_cursor": nil})
	}
	return err
}
func (a api) myRegistration(w http.ResponseWriter, r *http.Request) error {
	who, err := a.actor(r)
	if err != nil {
		return err
	}
	id, err := pathID(r, "registration_id")
	if err != nil {
		return err
	}
	var row json.RawMessage
	err = a.db.QueryRow(r.Context(), registrationRows+` AND r.id=$2::uuid`, who.id, id).Scan(&row)
	if err == nil {
		send(w, 200, row)
	}
	return err
}
