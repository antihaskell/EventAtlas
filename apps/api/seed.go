package main

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5/pgxpool"
)

func seedDemo(ctx context.Context, db *pgxpool.Pool, password string) error {
	if len(password) < 15 || len(password) > 128 {
		return errors.New("EVENTATLAS_DEMO_PASSWORD must contain 15–128 bytes")
	}
	tx, err := db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	if _, err = tx.Exec(ctx, `INSERT INTO cities(slug,name,timezone) VALUES ('moscow','Москва','Europe/Moscow') ON CONFLICT(slug) DO NOTHING;
 INSERT INTO categories(slug,name) VALUES ('lectures','Лекции') ON CONFLICT(slug) DO NOTHING;`); err != nil {
		return err
	}
	ids := make([]string, 2)
	for i, email := range []string{"organizer@example.test", "participant@example.test"} {
		if err = tx.QueryRow(ctx, `INSERT INTO accounts(email,email_verified_at) VALUES($1,now()) ON CONFLICT(email) DO UPDATE SET email=EXCLUDED.email RETURNING id::text`, email).Scan(&ids[i]); err != nil {
			return err
		}
		if _, err = tx.Exec(ctx, `INSERT INTO account_credentials(account_id,password_hash) VALUES($1::uuid,$2) ON CONFLICT(account_id) DO NOTHING`, ids[i], passwordHash(password)); err != nil {
			return err
		}
	}
	if _, err = tx.Exec(ctx, `INSERT INTO participant_profiles(account_id,display_name) VALUES($1::uuid,'Тестовый участник') ON CONFLICT(account_id) DO NOTHING`, ids[1]); err != nil {
		return err
	}
	if _, err = tx.Exec(ctx, `WITH added AS (
 INSERT INTO organizers(organizer_type,inn,ogrn,official_name,public_name,contact_name,contact_email,contact_phone,verification_state,verified_at)
 SELECT 'legal_entity','0000000000','0000000000000','Тестовая организация','Тестовая организация','Организатор','organizer@example.test','+70000000000','verified',now()
 WHERE NOT EXISTS (SELECT 1 FROM organizer_members WHERE account_id=$1::uuid)
 RETURNING id)
 INSERT INTO organizer_members(organizer_id,account_id) SELECT id,$1::uuid FROM added`, ids[0]); err != nil {
		return err
	}
	return tx.Commit(ctx)
}
