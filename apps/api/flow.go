package main

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"regexp"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

type api struct {
	db   *pgxpool.Pool
	demo bool
}

type object = map[string]any

type problem struct {
	status        int
	code, message string
}

func (e problem) Error() string    { return e.code }
func invalid(message string) error { return problem{422, "validation_failed", message} }

var missing = problem{404, "not_found", "Запись не найдена."}
var unauthorized = problem{401, "unauthorized", "Войдите в аккаунт."}
var uuidPattern = regexp.MustCompile("^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$")

func pathID(r *http.Request, key string) (string, error) {
	v := r.PathValue(key)
	if !uuidPattern.MatchString(v) {
		return "", invalid("Некорректный идентификатор.")
	}
	return v, nil
}

func send(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		log.Printf("write response: %v", err)
	}
}

func (a api) route(mux *http.ServeMux, pattern string, fn func(http.ResponseWriter, *http.Request) error) {
	mux.HandleFunc(pattern, func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		w.Header().Set("Cache-Control", "no-store")
		if err := fn(w, r.WithContext(ctx)); err != nil {
			var p problem
			if !errors.As(err, &p) {
				if errors.Is(err, pgx.ErrNoRows) {
					p = missing
				} else {
					id := rand.Text()
					log.Printf("%s %s: %v", id, pattern, err)
					w.Header().Set("X-Request-Id", id)
					send(w, 500, object{"code": "internal_error", "message": "Не удалось выполнить запрос.", "request_id": id})
					return
				}
			}
			id := rand.Text()
			w.Header().Set("X-Request-Id", id)
			send(w, p.status, object{"code": p.code, "message": p.message, "request_id": id})
		}
	})
}

func readBody(w http.ResponseWriter, r *http.Request, dst any, optional bool) error {
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 64<<10))
	dec.DisallowUnknownFields()
	err := dec.Decode(dst)
	if optional && errors.Is(err, io.EOF) {
		return nil
	}
	if err != nil {
		return problem{400, "bad_request", "Проверьте JSON запроса."}
	}
	if !errors.Is(dec.Decode(new(any)), io.EOF) {
		return problem{400, "bad_request", "Ожидается один объект JSON."}
	}
	return nil
}

type rowsDB interface {
	Query(context.Context, string, ...any) (pgx.Rows, error)
}

func jsonRows(ctx context.Context, db rowsDB, sql string, args ...any) ([]json.RawMessage, error) {
	rows, err := db.Query(ctx, sql, args...)
	if err != nil {
		return nil, err
	}
	result, err := pgx.CollectRows(rows, pgx.RowTo[json.RawMessage])
	if result == nil {
		result = []json.RawMessage{}
	}
	return result, err
}
func dbValidation(err error) error {
	var pg *pgconn.PgError
	if errors.As(err, &pg) && (pg.Code == "23514" || pg.Code == "23503" || pg.Code == "22P02" || pg.Code == "22003") {
		return invalid("Проверьте поля мероприятия и справочники.")
	}
	return err
}

func (a api) routes(mux *http.ServeMux) {
	a.route(mux, "POST /api/v1/auth/login", a.login)
	a.route(mux, "POST /api/v1/auth/logout", a.logout)
	a.route(mux, "GET /api/v1/me", a.me)
	a.route(mux, "GET /api/v1/locations/cities", a.cities)
	a.route(mux, "GET /api/v1/organizers/{organizer_id}/events", a.organizerEvents)
	a.route(mux, "POST /api/v1/organizers/{organizer_id}/events", a.createDraft)
	a.route(mux, "GET /api/v1/organizers/{organizer_id}/events/{event_id}", a.readDraft)
	a.route(mux, "PATCH /api/v1/organizers/{organizer_id}/events/{event_id}", a.patchDraft)
	a.route(mux, "POST /api/v1/organizers/{organizer_id}/events/{event_id}/publish", a.publish)
	a.route(mux, "GET /api/v1/events", a.catalog)
	a.route(mux, "GET /api/v1/events/map", a.eventMap)
	a.route(mux, "GET /api/v1/events/{event_id}", a.eventDetail)
	a.route(mux, "POST /api/v1/events/{event_id}/registrations", a.register)
	a.route(mux, "GET /api/v1/me/registrations", a.myRegistrations)
	a.route(mux, "GET /api/v1/me/registrations/{registration_id}", a.myRegistration)
}

func (a api) cities(w http.ResponseWriter, r *http.Request) error {
	cities, err := jsonRows(r.Context(), a.db, `SELECT jsonb_build_object('id',id,'slug',slug,'name',name,'timezone',timezone) FROM cities ORDER BY name,id`)
	if err == nil {
		send(w, 200, cities)
	}
	return err
}
