package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"net/http"
	"strings"
	"time"
	_ "time/tzdata"

	"github.com/jackc/pgx/v5"
)

type geoPoint struct {
	Type        string    `json:"type"`
	Coordinates []float64 `json:"coordinates"`
}
type placeInput struct {
	VenueID  *string   `json:"venue_id"`
	CityID   *string   `json:"city_id"`
	Name     *string   `json:"name"`
	Address  *string   `json:"address"`
	Location *geoPoint `json:"location"`
}
type price struct {
	Amount   int32  `json:"amount_minor"`
	Currency string `json:"currency"`
	Kind     string `json:"kind"`
}
type participationInput struct {
	Mode        *string    `json:"mode"`
	Capacity    *int32     `json:"capacity"`
	Opens       *time.Time `json:"registration_opens_at"`
	Closes      *time.Time `json:"registration_closes_at"`
	Price       *price     `json:"price"`
	PurchaseURL *string    `json:"purchase_url"`
}
type eventInput struct {
	Title         *string             `json:"title"`
	Description   *string             `json:"description"`
	Program       *string             `json:"program"`
	CategoryID    *string             `json:"category_id"`
	Starts        *time.Time          `json:"starts_at"`
	Ends          *time.Time          `json:"ends_at"`
	Timezone      *string             `json:"timezone"`
	Place         *placeInput         `json:"place"`
	Cover         *string             `json:"cover_asset_id"`
	Participation *participationInput `json:"participation"`
	ExternalTerms *bool               `json:"external_terms_confirmed"`
}

const draftProjection = `jsonb_build_object(
 'title',e.title,'description',e.description,'program',e.program,'category_id',e.category_id,
 'starts_at',e.starts_at,'ends_at',e.ends_at,'timezone',e.timezone,'cover_asset_id',e.cover_asset_id,
 'place',CASE WHEN coalesce(e.venue_id::text,e.city_id::text,e.place_name,e.place_address,e.location::text) IS NOT NULL
 THEN jsonb_build_object('venue_id',e.venue_id,'city_id',e.city_id,'name',e.place_name,'address',e.place_address,
 'location',ST_AsGeoJSON(e.location)::jsonb) END,
 'participation',CASE WHEN coalesce(e.participation_mode,e.capacity::text,e.amount_minor::text,
 e.registration_opens_at::text,e.registration_closes_at::text,e.purchase_url) IS NOT NULL THEN jsonb_build_object(
 'mode',e.participation_mode,'capacity',e.capacity,'registration_opens_at',e.registration_opens_at,
 'registration_closes_at',e.registration_closes_at,'purchase_url',e.purchase_url,
 'price',CASE WHEN e.amount_minor IS NOT NULL THEN jsonb_build_object('amount_minor',e.amount_minor,'currency',e.currency,'kind',e.price_kind) END) END
)`
const ownerProjection = draftProjection + ` || jsonb_build_object('id',e.id,'organizer_id',e.organizer_id,'version',e.version,
 'status',CASE WHEN e.status='published' AND e.ends_at<=now() THEN 'finished' ELSE e.status END,
 'published_at',e.published_at,'cancelled_at',e.cancelled_at,'updated_at',e.updated_at,
 'requires_restore',e.suspended_at IS NOT NULL AND e.status='published' AND e.starts_at>now())`

var organizerRestricted = problem{403, "forbidden", "Кабинет временно ограничен."}

func (a api) withOwner(r *http.Request, operation func(pgx.Tx, string, string) error) error {
	org, err := pathID(r, "organizer_id")
	if err != nil {
		return err
	}
	who, err := a.actor(r)
	if err != nil {
		return err
	}
	ctx := r.Context()
	tx, err := a.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var state string
	err = tx.QueryRow(ctx, `SELECT o.verification_state FROM organizers o JOIN organizer_members m ON m.organizer_id=o.id
 WHERE o.id=$1::uuid AND m.account_id=$2::uuid FOR SHARE OF o`, org, who.id).Scan(&state)
	if err != nil {
		return err
	}
	if state != "pending" && state != "verified" {
		return organizerRestricted
	}
	if err = operation(tx, org, state); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (a api) ownerEvent(ctx context.Context, tx pgx.Tx, org, id string) (json.RawMessage, int, error) {
	var body json.RawMessage
	var version int
	err := tx.QueryRow(ctx, `SELECT `+ownerProjection+`,e.version FROM events e WHERE e.id=$1::uuid AND e.organizer_id=$2::uuid`, id, org).Scan(&body, &version)
	return body, version, err
}
func sendEvent(w http.ResponseWriter, status int, body json.RawMessage, version int) {
	w.Header().Set("ETag", fmt.Sprintf("%q", fmt.Sprint(version)))
	send(w, status, body)
}
func (a api) organizerEvents(w http.ResponseWriter, r *http.Request) error {
	var rows []json.RawMessage
	err := a.withOwner(r, func(tx pgx.Tx, org, _ string) error {
		var err error
		rows, err = jsonRows(r.Context(), tx, `SELECT `+ownerProjection+` FROM events e WHERE e.organizer_id=$1::uuid ORDER BY e.updated_at DESC,e.id LIMIT 100`, org)
		return err
	})
	if err == nil {
		send(w, 200, object{"items": rows, "next_cursor": nil})
	}
	return err
}
func (a api) readDraft(w http.ResponseWriter, r *http.Request) error {
	id, err := pathID(r, "event_id")
	if err != nil {
		return err
	}
	var body json.RawMessage
	var version int
	err = a.withOwner(r, func(tx pgx.Tx, org, _ string) error {
		var err error
		body, version, err = a.ownerEvent(r.Context(), tx, org, id)
		return err
	})
	if errors.Is(err, organizerRestricted) {
		return missing
	}
	if err == nil {
		sendEvent(w, 200, body, version)
	}
	return err
}
func (a api) createDraft(w http.ResponseWriter, r *http.Request) error {
	var input eventInput
	if err := readBody(w, r, &input, true); err != nil {
		return err
	}
	var body json.RawMessage
	var version int
	err := a.withOwner(r, func(tx pgx.Tx, org, _ string) error {
		ctx := r.Context()
		var id string
		if err := tx.QueryRow(ctx, `INSERT INTO events(organizer_id) VALUES($1::uuid) RETURNING id::text`, org).Scan(&id); err != nil {
			return err
		}
		if err := saveDraft(ctx, tx, id, input); err != nil {
			return err
		}
		var err error
		body, version, err = a.ownerEvent(ctx, tx, org, id)
		return err
	})
	if err == nil {
		sendEvent(w, 201, body, version)
	}
	return err
}

func lockDraft(r *http.Request, tx pgx.Tx, org, id string) (eventInput, error) {
	var input eventInput
	var version int
	var state string
	var data json.RawMessage
	if r.Header.Get("If-Match") == "" {
		return input, problem{428, "if_match_required", "Передайте If-Match."}
	}
	err := tx.QueryRow(r.Context(), `SELECT e.status,e.version,`+draftProjection+` FROM events e WHERE e.id=$1::uuid AND e.organizer_id=$2::uuid FOR UPDATE`, id, org).Scan(&state, &version, &data)
	if err != nil {
		return input, err
	}
	if r.Header.Get("If-Match") != fmt.Sprintf("%q", fmt.Sprint(version)) {
		return input, problem{412, "version_mismatch", "Событие изменилось. Обновите черновик."}
	}
	if state != "draft" {
		return input, problem{409, "event_state_conflict", "Операция доступна для черновика."}
	}
	err = json.Unmarshal(data, &input)
	return input, err
}

func saveDraft(ctx context.Context, tx pgx.Tx, id string, input eventInput) error {
	place := placeInput{}
	if input.Place != nil {
		place = *input.Place
	}
	participation := participationInput{}
	if input.Participation != nil {
		participation = *input.Participation
	}
	var lon, lat *float64
	if place.Location != nil {
		p := place.Location
		if p.Type != "Point" || len(p.Coordinates) != 2 || !validCoordinates(p.Coordinates[0], p.Coordinates[1]) {
			return invalid("Укажите точку GeoJSON с долготой и широтой.")
		}
		lon, lat = &p.Coordinates[0], &p.Coordinates[1]
	}
	var amount *int32
	var currency, kind *string
	if participation.Price != nil {
		amount, currency, kind = &participation.Price.Amount, &participation.Price.Currency, &participation.Price.Kind
	}
	if input.Timezone != nil {
		if _, err := time.LoadLocation(*input.Timezone); err != nil || *input.Timezone == "" || *input.Timezone == "Local" {
			return invalid("Укажите часовой пояс IANA.")
		}
	}
	_, err := tx.Exec(ctx, `UPDATE events SET title=$2,description=$3,program=$4,category_id=$5::uuid,
 starts_at=$6,ends_at=$7,timezone=$8,venue_id=$9::uuid,city_id=$10::uuid,place_name=$11,
 place_address=$12,location=ST_SetSRID(ST_MakePoint($13::float8,$14::float8),4326)::geography,
 cover_asset_id=$15::uuid,participation_mode=$16,capacity=$17,registration_opens_at=$18,
 registration_closes_at=$19,amount_minor=$20,currency=$21,price_kind=$22,purchase_url=$23,updated_at=now()
 WHERE id=$1::uuid`, id, input.Title, input.Description, input.Program, input.CategoryID, input.Starts, input.Ends,
		input.Timezone, place.VenueID, place.CityID, place.Name, place.Address, lon, lat, input.Cover, participation.Mode,
		participation.Capacity, participation.Opens, participation.Closes, amount, currency, kind, participation.PurchaseURL)
	return dbValidation(err)
}

func validCoordinates(lon, lat float64) bool {
	return !math.IsNaN(lon) && !math.IsNaN(lat) && lon >= -180 && lon <= 180 && lat >= -90 && lat <= 90
}
func (a api) patchDraft(w http.ResponseWriter, r *http.Request) error {
	id, err := pathID(r, "event_id")
	if err != nil {
		return err
	}
	var body json.RawMessage
	var version int
	err = a.withOwner(r, func(tx pgx.Tx, org, _ string) error {
		input, err := lockDraft(r, tx, org, id)
		if err != nil {
			return err
		}
		before, _ := json.Marshal(input)
		if err = readBody(w, r, &input, false); err != nil {
			return err
		}
		after, _ := json.Marshal(input)
		if string(before) != string(after) {
			if err = saveDraft(r.Context(), tx, id, input); err != nil {
				return err
			}
			if _, err = tx.Exec(r.Context(), `UPDATE events SET version=version+1 WHERE id=$1::uuid`, id); err != nil {
				return err
			}
		}
		body, version, err = a.ownerEvent(r.Context(), tx, org, id)
		return err
	})
	if err == nil {
		sendEvent(w, 200, body, version)
	}
	return err
}

func (a api) publish(w http.ResponseWriter, r *http.Request) error {
	id, err := pathID(r, "event_id")
	if err != nil {
		return err
	}
	var body json.RawMessage
	var version int
	err = a.withOwner(r, func(tx pgx.Tx, org, state string) error {
		if state != "verified" {
			return problem{403, "organizer_not_verified", "Требуется проверка организатора."}
		}
		input, err := lockDraft(r, tx, org, id)
		if err != nil {
			return err
		}
		ctx := r.Context()
		if input.Title == nil || input.Description == nil || input.CategoryID == nil || input.Starts == nil || input.Ends == nil ||
			input.Timezone == nil || input.Place == nil || input.Participation == nil || input.Participation.Mode == nil {
			return invalid("Заполните обязательные поля черновика.")
		}
		var now time.Time
		if err = tx.QueryRow(ctx, "SELECT now()").Scan(&now); err != nil {
			return err
		}
		if !input.Starts.After(now) {
			return invalid("Начало мероприятия должно быть в будущем.")
		}
		if *input.Participation.Mode != "free_registration" {
			return invalid("В тестовом сценарии доступна бесплатная запись.")
		}
		if input.Participation.Price != nil && (input.Participation.Price.Amount != 0 || input.Participation.Price.Currency != "RUB" || input.Participation.Price.Kind != "fixed") {
			return invalid("Для бесплатной записи цена должна равняться нулю.")
		}
		if input.Participation.PurchaseURL != nil {
			return invalid("Для бесплатной записи ссылка на покупку не используется.")
		}
		var active bool
		if err = tx.QueryRow(ctx, `SELECT is_active FROM categories WHERE id=$1::uuid`, *input.CategoryID).Scan(&active); err != nil && !errors.Is(err, pgx.ErrNoRows) {
			return err
		}
		if !active {
			return invalid("Выберите активную категорию.")
		}
		if input.Cover != nil {
			var ready bool
			if err = tx.QueryRow(ctx, `SELECT status='ready' FROM media_assets WHERE id=$1::uuid AND organizer_id=$2::uuid`, *input.Cover, org).Scan(&ready); err != nil && !errors.Is(err, pgx.ErrNoRows) {
				return err
			}
			if !ready {
				return invalid("Обложка ещё не готова.")
			}
		}
		place := input.Place
		if place.VenueID != nil {
			var city, name, address string
			var lon, lat float64
			err = tx.QueryRow(ctx, `SELECT city_id::text,name,address,ST_X(location::geometry),ST_Y(location::geometry)
       FROM venues WHERE id=$1::uuid AND organizer_id=$2::uuid`, *place.VenueID, org).Scan(&city, &name, &address, &lon, &lat)
			if err != nil {
				return err
			}
			if place.CityID == nil {
				place.CityID = &city
			}
			if place.Name == nil {
				place.Name = &name
			}
			if place.Address == nil {
				place.Address = &address
			}
			if place.Location == nil {
				place.Location = &geoPoint{"Point", []float64{lon, lat}}
			}
		}
		if place.CityID == nil || place.Name == nil || place.Address == nil || place.Location == nil ||
			strings.TrimSpace(*place.Name) == "" || strings.TrimSpace(*place.Address) == "" {
			return invalid("Заполните площадку и её координаты.")
		}
		if place.VenueID == nil {
			var venue string
			c := place.Location.Coordinates
			err = tx.QueryRow(ctx, `INSERT INTO venues(organizer_id,city_id,name,address,location) VALUES($1::uuid,$2::uuid,$3,$4,ST_SetSRID(ST_MakePoint($5,$6),4326)::geography) RETURNING id::text`, org, *place.CityID, *place.Name, *place.Address, c[0], c[1]).Scan(&venue)
			if err != nil {
				return dbValidation(err)
			}
			place.VenueID = &venue
		}
		in := input.Participation
		if in.Opens == nil {
			in.Opens = &now
		}
		if in.Closes == nil {
			in.Closes = input.Starts
		}
		if !in.Closes.After(now) {
			return invalid("Окно регистрации уже закрыто.")
		}
		in.Price = &price{0, "RUB", "fixed"}
		if err = saveDraft(ctx, tx, id, input); err != nil {
			return err
		}
		if _, err = tx.Exec(ctx, `UPDATE events SET status='published',published_at=now(),version=version+1 WHERE id=$1::uuid`, id); err != nil {
			return dbValidation(err)
		}
		if _, err = tx.Exec(ctx, `INSERT INTO event_revisions(event_id,version,kind) SELECT id,version,'published' FROM events WHERE id=$1::uuid`, id); err != nil {
			return err
		}
		body, version, err = a.ownerEvent(ctx, tx, org, id)
		return err
	})
	if err == nil {
		sendEvent(w, 200, body, version)
	}
	return err
}
