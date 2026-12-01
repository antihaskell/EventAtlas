\set ON_ERROR_STOP on
BEGIN;

DO $$
<<verify>>
DECLARE
    owner_id uuid;
    visitor_id uuid;
    organizer_id uuid;
    other_organizer_id uuid;
    city_id uuid;
    district_id uuid;
    station_id uuid;
    category_id uuid;
    venue_id uuid;
    cover_id uuid;
    draft_id uuid;
    event_id uuid;
    registration_id uuid;
    request_key uuid := gen_random_uuid();
    cancel_key uuid := gen_random_uuid();
    started_at timestamptz := clock_timestamp();
    restricted_on timestamptz;
    point geography := ST_SetSRID(ST_MakePoint(37.6176, 55.7558), 4326)::geography;
    reply record;
BEGIN
    INSERT INTO accounts (email, email_verified_at) VALUES (gen_random_uuid() || '@example.invalid', started_at)
    RETURNING id INTO owner_id;
    INSERT INTO accounts (email, email_verified_at) VALUES (gen_random_uuid() || '@example.invalid', started_at)
    RETURNING id INTO visitor_id;
    INSERT INTO participant_profiles (account_id, display_name) VALUES (owner_id, 'Owner'), (visitor_id, 'Visitor');
    INSERT INTO organizers (organizer_type, inn, public_name, contact_name, contact_email, contact_phone)
    VALUES ('legal_entity', '0000000001', 'Test organizer', 'Test owner', 'org@example.invalid', '+70000000000')
    RETURNING id INTO organizer_id;
    INSERT INTO organizers (organizer_type, inn, public_name, contact_name, contact_email, contact_phone)
    VALUES ('legal_entity', '0000000002', 'Other organizer', 'Other owner', 'other@example.invalid', '+70000000001')
    RETURNING id INTO other_organizer_id;
    INSERT INTO organizer_members (organizer_id, account_id) VALUES (organizer_id, owner_id);
    INSERT INTO cities (slug, name, timezone) VALUES ('p1-test', 'Test city', 'Europe/Moscow') RETURNING id INTO city_id;
    INSERT INTO districts (city_id, slug, name, boundary)
    VALUES (city_id, 'district', 'Test district', ST_Multi(ST_MakeEnvelope(37.55, 55.70, 37.70, 55.80, 4326)))
    RETURNING id INTO district_id;
    INSERT INTO metro_stations (city_id, slug, name, line, location)
    VALUES (city_id, 'station', 'Test station', '1', point) RETURNING id INTO station_id;
    INSERT INTO categories (slug, name) VALUES ('p1-test', 'Test category') RETURNING id INTO category_id;
    INSERT INTO venues (organizer_id, city_id, name, address, location)
    VALUES (organizer_id, city_id, 'Test venue', 'Test address', point) RETURNING id INTO venue_id;
    INSERT INTO media_assets (organizer_id, storage_key, mime_type, size_bytes, status)
    VALUES (organizer_id, 'test/' || gen_random_uuid(), 'image/png', 1234, 'ready') RETURNING id INTO cover_id;

    INSERT INTO events (organizer_id) VALUES (organizer_id) RETURNING id INTO draft_id;
    BEGIN
        UPDATE events SET status = 'published', published_at = started_at WHERE id = draft_id;
        RAISE EXCEPTION 'incomplete draft was published';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    BEGIN
        INSERT INTO events (organizer_id, venue_id) VALUES (other_organizer_id, venue_id);
        RAISE EXCEPTION 'foreign venue was accepted';
    EXCEPTION WHEN foreign_key_violation THEN NULL;
    END;

    INSERT INTO organizer_registry_checks (organizer_id, verification_version, provider, result, checked_inn, matched_ogrn)
    VALUES (organizer_id, 1, 'test', 'active', '0000000001', '0000000000001');
    IF p1_verify_organizer(organizer_id, 1, 'Test company', '0000000000001') THEN
        RAISE EXCEPTION 'registry check incorrectly grants authority';
    END IF;
    INSERT INTO organizer_authority_checks (organizer_id, verification_version, method, status, decided_at)
    VALUES (organizer_id, 1, 'official_email', 'confirmed', started_at);
    IF NOT p1_verify_organizer(organizer_id, 1, 'Test company', '0000000000001') THEN
        RAISE EXCEPTION 'organizer should be verified';
    END IF;

    INSERT INTO events (organizer_id, category_id, venue_id, cover_asset_id, status, title, description,
        starts_at, ends_at, timezone, city_id, place_name, place_address, location, participation_mode,
        capacity, registration_opens_at, registration_closes_at, amount_minor, currency, price_kind, published_at)
    VALUES (organizer_id, category_id, venue_id, cover_id, 'published', 'Test exhibition', 'Test description',
        started_at + interval '1 day', started_at + interval '25 hours', 'Europe/Moscow', city_id,
        'Test venue', 'Test address', point, 'free_registration', 1, started_at - interval '1 minute',
        started_at + interval '1 day', 0, 'RUB', 'fixed', started_at) RETURNING id INTO event_id;

    IF NOT EXISTS (SELECT 1 FROM public_catalog_events e, districts d, metro_stations m
        WHERE e.id = event_id AND d.id = district_id AND m.id = station_id
        AND ST_Intersects(e.location::geometry, d.boundary) AND ST_DWithin(e.location, m.location, 1200)
        AND ST_Intersects(e.location::geometry, ST_MakeEnvelope(37.55, 55.70, 37.70, 55.80, 4326))
        AND tstzrange(e.starts_at, e.ends_at, '[)') && tstzrange(started_at, started_at + interval '2 days', '[)')
        AND e.search_text LIKE '%exhibition%') THEN
        RAISE EXCEPTION 'catalog filters missed an available event';
    END IF;

    SELECT * INTO STRICT reply FROM p1_change_registration(owner_id, 'register', event_id, request_key);
    registration_id := (reply.body->>'id')::uuid;
    IF reply.http_status <> 201 THEN RAISE EXCEPTION 'registration must be created'; END IF;
    SELECT * INTO STRICT reply FROM p1_change_registration(owner_id, 'register', event_id, request_key);
    IF reply.http_status <> 201 OR reply.body->>'id' <> registration_id::text THEN
        RAISE EXCEPTION 'retry did not return the original result';
    END IF;
    SELECT * INTO STRICT reply FROM p1_change_registration(owner_id, 'register', event_id, gen_random_uuid());
    IF reply.http_status <> 200 OR reply.body->>'id' <> registration_id::text THEN
        RAISE EXCEPTION 'active confirmation was duplicated';
    END IF;
    BEGIN
        PERFORM p1_change_registration(visitor_id, 'register', event_id, gen_random_uuid());
        RAISE EXCEPTION 'overbooking was accepted';
    EXCEPTION WHEN SQLSTATE 'P1000' THEN
        IF SQLERRM <> 'event_full' THEN RAISE; END IF;
    END;

    PERFORM p1_change_registration(owner_id, 'cancel', registration_id, cancel_key);
    PERFORM p1_change_registration(owner_id, 'cancel', registration_id, cancel_key);
    SELECT * INTO STRICT reply FROM p1_change_registration(visitor_id, 'register', event_id, gen_random_uuid());
    IF reply.http_status <> 201 THEN RAISE EXCEPTION 'cancellation did not free the place'; END IF;

    IF NOT p1_restrict_organizer(organizer_id, 'recheck_required') THEN RAISE EXCEPTION 'restriction failed'; END IF;
    SELECT o.restricted_at INTO STRICT restricted_on FROM organizers o WHERE o.id = organizer_id;
    PERFORM p1_restrict_organizer(organizer_id, 'rejected');
    IF EXISTS (SELECT 1 FROM public_event_cards e WHERE e.id = event_id)
        OR NOT EXISTS (SELECT 1 FROM organizer_purge_jobs j WHERE j.organizer_id = verify.organizer_id
            AND j.due_at = restricted_on + interval '720 hours') THEN
        RAISE EXCEPTION 'restriction exposed data or extended the deletion deadline';
    END IF;
    SELECT * INTO STRICT reply FROM p1_change_registration(visitor_id, 'cancel', (reply.body->>'id')::uuid, gen_random_uuid());
    IF reply.body->>'status' <> 'cancelled' OR reply.body->>'event_id' IS NOT NULL THEN
        RAISE EXCEPTION 'hidden cancellation leaked data or failed';
    END IF;
    IF p1_purge_due_organizer(organizer_id) THEN RAISE EXCEPTION 'premature purge'; END IF;
    UPDATE organizer_purge_jobs j SET restricted_at = restricted_on - interval '721 hours', due_at = restricted_on - interval '1 hour'
    WHERE j.organizer_id = verify.organizer_id;
    IF NOT p1_purge_due_organizer(organizer_id) THEN RAISE EXCEPTION 'due purge did not complete'; END IF;
    IF EXISTS (SELECT 1 FROM events e WHERE e.id = event_id)
        OR EXISTS (SELECT 1 FROM registrations r WHERE r.event_id = verify.event_id)
        OR NOT EXISTS (SELECT 1 FROM participant_profiles p WHERE p.account_id = owner_id)
        OR NOT EXISTS (SELECT 1 FROM media_cleanup_jobs j WHERE j.storage_key LIKE 'test/%') THEN
        RAISE EXCEPTION 'purge did not preserve the participant or clean organizer data';
    END IF;
    RAISE NOTICE 'P1 database checks passed';
END;
$$;

ROLLBACK;
