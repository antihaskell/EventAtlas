\set ON_ERROR_STOP on
BEGIN;

SELECT pg_advisory_xact_lock(182641538, 1);

CREATE TABLE IF NOT EXISTS schema_migrations (
    version integer PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
);

SELECT NOT EXISTS (SELECT 1 FROM schema_migrations WHERE version = 1) AS apply_001 \gset
\if :apply_001
    \ir migrations/001_p1_schema.sql
    INSERT INTO schema_migrations (version) VALUES (1);
\endif

SELECT NOT EXISTS (SELECT 1 FROM schema_migrations WHERE version = 2) AS apply_002 \gset
\if :apply_002
    \ir migrations/002_p1_operations.sql
    INSERT INTO schema_migrations (version) VALUES (2);
\endif

COMMIT;
