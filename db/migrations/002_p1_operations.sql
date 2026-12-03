-- Internal views. The API maps explicit public fields from these rows.
CREATE VIEW public_event_cards AS
SELECT e.*
FROM events e
JOIN organizers o ON o.id = e.organizer_id
WHERE o.verification_state = 'verified' AND e.status IN ('published', 'cancelled')
  AND e.suspended_at IS NULL AND e.moderation_blocked_at IS NULL;

CREATE VIEW public_catalog_events AS
SELECT * FROM public_event_cards WHERE status = 'published' AND ends_at > statement_timestamp();

CREATE FUNCTION p1_enqueue_media_cleanup() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO media_cleanup_jobs (storage_key) VALUES (OLD.storage_key)
    ON CONFLICT (storage_key) DO NOTHING;
    RETURN OLD;
END;
$$;

CREATE TRIGGER enqueue_media_cleanup AFTER DELETE ON media_assets
FOR EACH ROW EXECUTE FUNCTION p1_enqueue_media_cleanup();

CREATE FUNCTION p1_restrict_organizer(p_organizer_id uuid, p_state text) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE
    organizer_row organizers%ROWTYPE;
    decision_time timestamptz;
BEGIN
    IF p_state IS NULL OR p_state NOT IN ('recheck_required', 'rejected') THEN
        RAISE EXCEPTION 'invalid restriction state';
    END IF;

    SELECT * INTO organizer_row FROM organizers WHERE id = p_organizer_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN false;
    END IF;
    IF organizer_row.verification_state = p_state THEN
        RETURN true;
    END IF;

    decision_time := clock_timestamp();
    UPDATE organizers
    SET verification_state = p_state,
        restricted_at = COALESCE(restricted_at, decision_time),
        verification_version = verification_version + (restricted_at IS NULL)::integer,
        updated_at = decision_time
    WHERE id = p_organizer_id RETURNING * INTO organizer_row;

    UPDATE events SET suspended_at = decision_time
    WHERE organizer_id = p_organizer_id AND suspended_at IS NULL;

    INSERT INTO organizer_purge_jobs (organizer_id, verification_version, reason, restricted_at, due_at)
    VALUES (p_organizer_id, organizer_row.verification_version, p_state, organizer_row.restricted_at,
        organizer_row.restricted_at + interval '720 hours')
    ON CONFLICT (organizer_id) DO UPDATE SET reason = EXCLUDED.reason;
    RETURN true;
END;
$$;

CREATE FUNCTION p1_verify_organizer(p_organizer_id uuid, p_version integer, p_official_name text, p_ogrn text)
RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE
    organizer_row organizers%ROWTYPE;
    decision_time timestamptz;
BEGIN
    SELECT * INTO organizer_row FROM organizers WHERE id = p_organizer_id FOR UPDATE;
    decision_time := clock_timestamp();
    IF NOT FOUND OR p_version IS DISTINCT FROM organizer_row.verification_version
        OR decision_time >= organizer_row.restricted_at + interval '720 hours' THEN
        RETURN false;
    END IF;

    IF NOT COALESCE((SELECT result = 'active' AND checked_inn = organizer_row.inn AND matched_ogrn = p_ogrn
        FROM organizer_registry_checks
        WHERE organizer_id = p_organizer_id AND verification_version = p_version AND result <> 'unavailable'
        ORDER BY checked_at DESC, id LIMIT 1), false)
        OR NOT COALESCE((SELECT status = 'confirmed' FROM organizer_authority_checks
        WHERE organizer_id = p_organizer_id AND verification_version = p_version
        ORDER BY submitted_at DESC, id LIMIT 1), false) THEN
        RETURN false;
    END IF;

    UPDATE organizers SET verification_state = 'verified', restricted_at = NULL,
        verified_at = decision_time, official_name = p_official_name, ogrn = p_ogrn, updated_at = decision_time
    WHERE id = p_organizer_id;
    UPDATE events SET suspended_at = NULL WHERE organizer_id = p_organizer_id AND status = 'draft';
    DELETE FROM organizer_purge_jobs WHERE organizer_id = p_organizer_id;
    RETURN true;
END;
$$;

CREATE FUNCTION p1_purge_due_organizer(p_organizer_id uuid) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE
    organizer_row organizers%ROWTYPE;
BEGIN
    SELECT * INTO organizer_row FROM organizers WHERE id = p_organizer_id FOR UPDATE;
    IF NOT FOUND OR organizer_row.verification_state NOT IN ('recheck_required', 'rejected') THEN
        RETURN false;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM organizer_purge_jobs j WHERE j.organizer_id = p_organizer_id
        AND j.verification_version = organizer_row.verification_version AND j.due_at <= clock_timestamp()) THEN
        RETURN false;
    END IF;

    DELETE FROM organizers WHERE id = p_organizer_id;
    RETURN true;
END;
$$;

-- p_target_id is an event for register, or the caller's registration for cancel.
-- Errors use P1000 with the API code as MESSAGE. The caller maps codes to HTTP.
CREATE FUNCTION p1_change_registration(p_account_id uuid, p_operation text, p_target_id uuid, p_request_key uuid)
RETURNS TABLE (http_status integer, body jsonb) LANGUAGE plpgsql AS $$
DECLARE
    profile_id uuid;
    target_event_id uuid;
    organizer_row organizers%ROWTYPE;
    event_row events%ROWTYPE;
    registration_row registrations%ROWTYPE;
    previous_request registration_requests%ROWTYPE;
    request_time timestamptz;
    is_visible boolean;
BEGIN
    IF p_operation IS NULL OR p_operation NOT IN ('register', 'cancel') OR p_request_key IS NULL THEN
        RAISE EXCEPTION USING ERRCODE = 'P1000', MESSAGE = 'validation_failed';
    END IF;
    SELECT p.id INTO profile_id FROM participant_profiles p JOIN accounts a ON a.id = p.account_id
    WHERE a.id = p_account_id AND a.status = 'active' FOR UPDATE OF p;
    IF NOT FOUND THEN
        RAISE EXCEPTION USING ERRCODE = 'P1000', MESSAGE = 'participant_profile_required';
    END IF;

    IF p_operation = 'register' THEN
        target_event_id := p_target_id;
    ELSE
        SELECT event_id INTO target_event_id FROM registrations
        WHERE id = p_target_id AND participant_profile_id = profile_id;
    END IF;

    SELECT o.* INTO organizer_row FROM organizers o JOIN events e ON e.organizer_id = o.id
    WHERE e.id = target_event_id FOR SHARE OF o;
    IF NOT FOUND THEN
        RAISE EXCEPTION USING ERRCODE = 'P1000', MESSAGE = 'not_found';
    END IF;
    SELECT * INTO event_row FROM events WHERE id = target_event_id FOR NO KEY UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION USING ERRCODE = 'P1000', MESSAGE = 'not_found';
    END IF;

    request_time := clock_timestamp();
    is_visible := organizer_row.verification_state = 'verified' AND event_row.status IN ('published', 'cancelled')
        AND event_row.suspended_at IS NULL AND event_row.moderation_blocked_at IS NULL;
    IF p_operation = 'register' AND NOT is_visible THEN
        RAISE EXCEPTION USING ERRCODE = 'P1000', MESSAGE = 'not_found';
    END IF;

    DELETE FROM registration_requests WHERE participant_profile_id = profile_id
        AND operation = p_operation AND request_key = p_request_key AND expires_at <= request_time;
    SELECT * INTO previous_request FROM registration_requests WHERE participant_profile_id = profile_id
        AND operation = p_operation AND request_key = p_request_key;
    IF FOUND THEN
        SELECT * INTO registration_row FROM registrations WHERE id = previous_request.registration_id;
        IF (p_operation = 'register' AND registration_row.event_id <> p_target_id)
            OR (p_operation = 'cancel' AND registration_row.id <> p_target_id) THEN
            RAISE EXCEPTION USING ERRCODE = 'P1000', MESSAGE = 'idempotency_key_conflict';
        END IF;
        http_status := previous_request.response_status;
        body := previous_request.response || jsonb_build_object('event_id', CASE WHEN is_visible THEN target_event_id END);
        RETURN NEXT;
        RETURN;
    END IF;

    http_status := 200;
    IF p_operation = 'register' THEN
        SELECT * INTO registration_row FROM registrations WHERE event_id = target_event_id
            AND participant_profile_id = profile_id AND status = 'confirmed';
        IF NOT FOUND THEN
            IF event_row.status <> 'published' OR event_row.participation_mode <> 'free_registration'
                OR request_time < event_row.registration_opens_at OR request_time >= event_row.registration_closes_at THEN
                RAISE EXCEPTION USING ERRCODE = 'P1000', MESSAGE = 'registration_closed';
            END IF;
            IF event_row.capacity IS NOT NULL AND (SELECT count(*) FROM registrations
                WHERE event_id = target_event_id AND status = 'confirmed') >= event_row.capacity THEN
                RAISE EXCEPTION USING ERRCODE = 'P1000', MESSAGE = 'event_full';
            END IF;
            INSERT INTO registrations (event_id, participant_profile_id, confirmed_at)
            VALUES (target_event_id, profile_id, request_time) RETURNING * INTO registration_row;
            http_status := 201;
        END IF;
    ELSE
        SELECT * INTO STRICT registration_row FROM registrations WHERE id = p_target_id
            AND participant_profile_id = profile_id;
        IF registration_row.status = 'confirmed' THEN
            IF request_time >= event_row.starts_at THEN
                RAISE EXCEPTION USING ERRCODE = 'P1000', MESSAGE = 'cancellation_closed';
            END IF;
            UPDATE registrations SET status = 'cancelled', cancelled_at = request_time, cancel_reason = 'participant'
            WHERE id = p_target_id RETURNING * INTO registration_row;
        END IF;
    END IF;

    body := jsonb_build_object('id', registration_row.id, 'status', registration_row.status,
        'confirmed_at', registration_row.confirmed_at, 'cancelled_at', registration_row.cancelled_at,
        'cancel_reason', registration_row.cancel_reason);
    INSERT INTO registration_requests (participant_profile_id, operation, request_key, registration_id,
        response_status, response, expires_at)
    VALUES (profile_id, p_operation, p_request_key, registration_row.id, http_status, body, request_time + interval '24 hours');
    body := body || jsonb_build_object('event_id', CASE WHEN is_visible THEN target_event_id END);
    RETURN NEXT;
END;
$$;
