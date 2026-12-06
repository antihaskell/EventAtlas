package main

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Category struct {
	ID   string `json:"id"`
	Slug string `json:"slug"`
	Name string `json:"name"`
}

func main() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		log.Fatal("DATABASE_URL is not set")
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	db, err := pgxpool.New(ctx, dsn)
	if err != nil {
		log.Fatalf("Configure PostgreSQL: %v", err)
	}
	defer db.Close()

	if err := db.Ping(ctx); err != nil {
		log.Fatalf("Connect to PostgreSQL: %v", err)
	}

	demo := os.Getenv("EVENTATLAS_DEMO") == "1"
	if len(os.Args) == 2 && os.Args[1] == "seed-demo" {
		if !demo {
			log.Fatal("seed-demo requires EVENTATLAS_DEMO=1")
		}
		if err := seedDemo(ctx, db, os.Getenv("EVENTATLAS_DEMO_PASSWORD")); err != nil {
			log.Fatal(err)
		}
		log.Println("Demo accounts and reference data ready")
		return
	}
	addr := os.Getenv("EVENTATLAS_LISTEN")
	if addr == "" {
		addr = "127.0.0.1:8080"
	}
	if demo && !demoListen(addr) {
		log.Fatal("Demo mode requires a loopback listener")
	}

	mux := http.NewServeMux()
	api{db: db, demo: demo}.routes(mux)
	mux.HandleFunc("GET /api/v1/categories", func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
		defer cancel()

		rows, err := db.Query(ctx, `
			SELECT id::text AS id, slug, name
			FROM categories
			WHERE is_active
			ORDER BY name, id
		`)
		if err != nil {
			log.Printf("Query categories: %v", err)
			writeInternalError(w)
			return
		}

		categories, err := pgx.CollectRows(rows, pgx.RowToStructByName[Category])
		if err != nil {
			log.Printf("Read categories: %v", err)
			writeInternalError(w)
			return
		}

		if categories == nil {
			categories = []Category{}
		}

		w.Header().Set("Content-Type", "application/json")
		if err := json.NewEncoder(w).Encode(categories); err != nil {
			log.Printf("Write categories response: %v", err)
		}
	})

	log.Printf("API listening on %s", addr)
	server := &http.Server{Addr: addr, Handler: mux, ReadHeaderTimeout: 5 * time.Second}
	log.Fatal(server.ListenAndServe())
}

func writeInternalError(w http.ResponseWriter) {
	requestID := rand.Text()
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("X-Request-Id", requestID)
	w.WriteHeader(http.StatusInternalServerError)
	if err := json.NewEncoder(w).Encode(map[string]string{
		"code":       "internal_error",
		"message":    "Не удалось выполнить запрос.",
		"request_id": requestID,
	}); err != nil {
		log.Printf("Write error response %s: %v", requestID, err)
	}
}
