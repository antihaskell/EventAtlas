CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE accounts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL UNIQUE CHECK (email = lower(btrim(email)) AND length(email) BETWEEN 3 AND 254),
    email_verified_at timestamptz NOT NULL,
    status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE account_credentials (
    account_id uuid PRIMARY KEY REFERENCES accounts (id) ON DELETE CASCADE,
    password_hash text NOT NULL CHECK (password_hash LIKE '$argon2id$%'),
    password_changed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE participant_profiles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid NOT NULL UNIQUE REFERENCES accounts (id) ON DELETE CASCADE,
    display_name text NOT NULL CHECK (length(btrim(display_name)) BETWEEN 1 AND 120),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid NOT NULL REFERENCES accounts (id) ON DELETE CASCADE,
    token_hash bytea NOT NULL UNIQUE CHECK (octet_length(token_hash) = 32),
    created_at timestamptz NOT NULL DEFAULT now(),
    last_seen_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz,
    CHECK (expires_at > created_at AND last_seen_at >= created_at),
    CHECK (revoked_at IS NULL OR revoked_at >= created_at)
);
CREATE INDEX sessions_account_active_idx ON sessions (account_id) WHERE revoked_at IS NULL;
CREATE INDEX sessions_expires_idx ON sessions (expires_at);

CREATE TABLE auth_challenges (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    purpose text NOT NULL CHECK (purpose IN ('registration', 'password_reset')),
    email text NOT NULL CHECK (email = lower(btrim(email)) AND length(email) BETWEEN 3 AND 254),
    account_id uuid REFERENCES accounts (id) ON DELETE CASCADE,
    code_hash bytea NOT NULL CHECK (octet_length(code_hash) = 32),
    attempts smallint NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
    created_at timestamptz NOT NULL DEFAULT now(),
    code_expires_at timestamptz NOT NULL,
    verified_at timestamptz,
    grant_hash bytea UNIQUE CHECK (octet_length(grant_hash) = 32),
    grant_expires_at timestamptz,
    consumed_at timestamptz,
    revoked_at timestamptz,
    CHECK ((purpose = 'registration') = (account_id IS NULL)),
    CHECK (code_expires_at > created_at),
    CHECK ((verified_at IS NULL AND grant_hash IS NULL AND grant_expires_at IS NULL)
        OR (verified_at IS NOT NULL AND grant_hash IS NOT NULL AND grant_expires_at > verified_at
            AND grant_expires_at IS NOT NULL)),
    CHECK (consumed_at IS NULL OR (verified_at IS NOT NULL AND consumed_at >= verified_at))
);
CREATE UNIQUE INDEX auth_challenges_current_idx ON auth_challenges (purpose, email)
    WHERE consumed_at IS NULL AND revoked_at IS NULL;
CREATE INDEX auth_challenges_account_idx ON auth_challenges (account_id) WHERE account_id IS NOT NULL;
CREATE INDEX auth_challenges_expires_idx ON auth_challenges ((COALESCE(grant_expires_at, code_expires_at)));

CREATE TABLE organizers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_type text NOT NULL CHECK (organizer_type IN ('legal_entity', 'individual_entrepreneur')),
    inn text NOT NULL UNIQUE,
    ogrn text,
    official_name text CHECK (length(btrim(official_name)) BETWEEN 1 AND 500),
    public_name text NOT NULL CHECK (length(btrim(public_name)) BETWEEN 1 AND 200),
    contact_name text NOT NULL CHECK (length(btrim(contact_name)) BETWEEN 1 AND 200),
    contact_email text NOT NULL CHECK (length(contact_email) BETWEEN 3 AND 254),
    contact_phone text NOT NULL CHECK (contact_phone ~ '^\+[1-9][0-9]{7,14}$'),
    verification_state text NOT NULL DEFAULT 'pending'
        CHECK (verification_state IN ('pending', 'verified', 'recheck_required', 'rejected')),
    verification_version integer NOT NULL DEFAULT 1 CHECK (verification_version > 0),
    verified_at timestamptz,
    restricted_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK ((organizer_type = 'legal_entity' AND inn ~ '^[0-9]{10}$' AND (ogrn IS NULL OR ogrn ~ '^[0-9]{13}$'))
        OR (organizer_type = 'individual_entrepreneur' AND inn ~ '^[0-9]{12}$' AND (ogrn IS NULL OR ogrn ~ '^[0-9]{15}$'))),
    CHECK ((verification_state IN ('recheck_required', 'rejected')) = (restricted_at IS NOT NULL)),
    CHECK (verification_state <> 'verified' OR (verified_at IS NOT NULL AND official_name IS NOT NULL AND ogrn IS NOT NULL))
);

CREATE TABLE organizer_members (
    organizer_id uuid REFERENCES organizers (id) ON DELETE CASCADE,
    account_id uuid REFERENCES accounts (id) ON DELETE RESTRICT,
    role text NOT NULL DEFAULT 'owner' CHECK (role = 'owner'),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (organizer_id, account_id),
    UNIQUE (account_id),
    UNIQUE (organizer_id)
);

CREATE TABLE organizer_registry_checks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id uuid NOT NULL REFERENCES organizers (id) ON DELETE CASCADE,
    verification_version integer NOT NULL CHECK (verification_version > 0),
    provider text NOT NULL,
    result text NOT NULL CHECK (result IN ('active', 'inactive', 'not_found', 'unavailable')),
    checked_inn text NOT NULL,
    matched_ogrn text,
    provider_status text,
    checked_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX organizer_registry_checks_latest_idx
    ON organizer_registry_checks (organizer_id, verification_version, checked_at DESC, id);

CREATE TABLE organizer_authority_checks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id uuid NOT NULL REFERENCES organizers (id) ON DELETE CASCADE,
    verification_version integer NOT NULL CHECK (verification_version > 0),
    method text NOT NULL CHECK (method IN ('official_email', 'support_document')),
    evidence_reference text CHECK (length(btrim(evidence_reference)) BETWEEN 1 AND 500),
    status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'confirmed', 'rejected')),
    submitted_at timestamptz NOT NULL DEFAULT now(),
    decided_at timestamptz,
    CHECK ((status = 'submitted') = (decided_at IS NULL))
);
CREATE INDEX organizer_authority_checks_latest_idx
    ON organizer_authority_checks (organizer_id, verification_version, submitted_at DESC, id);

CREATE TABLE organizer_purge_jobs (
    organizer_id uuid PRIMARY KEY REFERENCES organizers (id) ON DELETE CASCADE,
    verification_version integer NOT NULL CHECK (verification_version > 0),
    reason text NOT NULL CHECK (reason IN ('recheck_required', 'rejected')),
    restricted_at timestamptz NOT NULL,
    due_at timestamptz NOT NULL CHECK (due_at = restricted_at + interval '720 hours')
);
CREATE INDEX organizer_purge_jobs_due_idx ON organizer_purge_jobs (due_at, organizer_id);

CREATE TABLE cities (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 150),
    timezone text NOT NULL CHECK (length(timezone) BETWEEN 1 AND 100)
);

CREATE TABLE districts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    city_id uuid NOT NULL REFERENCES cities (id) ON DELETE RESTRICT,
    slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 150),
    boundary geometry(MultiPolygon, 4326) NOT NULL CHECK (NOT ST_IsEmpty(boundary) AND ST_IsValid(boundary)),
    UNIQUE (city_id, slug)
);

CREATE TABLE metro_stations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    city_id uuid NOT NULL REFERENCES cities (id) ON DELETE RESTRICT,
    slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 150),
    line text NOT NULL CHECK (length(btrim(line)) BETWEEN 1 AND 150),
    location geography(Point, 4326) NOT NULL CHECK (NOT ST_IsEmpty(location::geometry)),
    UNIQUE (city_id, slug)
);

CREATE TABLE categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 100),
    is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE venues (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id uuid NOT NULL REFERENCES organizers (id) ON DELETE CASCADE,
    city_id uuid NOT NULL REFERENCES cities (id) ON DELETE RESTRICT,
    name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 200),
    address text NOT NULL CHECK (length(btrim(address)) BETWEEN 1 AND 500),
    location geography(Point, 4326) NOT NULL CHECK (NOT ST_IsEmpty(location::geometry)),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (organizer_id, id)
);
CREATE INDEX venues_city_idx ON venues (city_id);

CREATE TABLE media_assets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id uuid NOT NULL REFERENCES organizers (id) ON DELETE CASCADE,
    storage_key text NOT NULL UNIQUE CHECK (length(storage_key) BETWEEN 1 AND 500),
    mime_type text NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
    size_bytes integer NOT NULL CHECK (size_bytes BETWEEN 1 AND 5000000),
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready')),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (organizer_id, id)
);

CREATE TABLE media_cleanup_jobs (
    storage_key text PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    available_at timestamptz NOT NULL DEFAULT now(),
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0)
);
CREATE INDEX media_cleanup_jobs_available_idx ON media_cleanup_jobs (available_at, storage_key);

CREATE TABLE events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id uuid NOT NULL REFERENCES organizers (id) ON DELETE CASCADE,
    category_id uuid REFERENCES categories (id) ON DELETE RESTRICT,
    venue_id uuid,
    cover_asset_id uuid,
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled')),
    version integer NOT NULL DEFAULT 1 CHECK (version > 0),
    title text CHECK (length(btrim(title)) BETWEEN 1 AND 200),
    description text CHECK (length(btrim(description)) BETWEEN 1 AND 10000),
    program text CHECK (length(btrim(program)) BETWEEN 1 AND 10000),
    starts_at timestamptz,
    ends_at timestamptz,
    timezone text CHECK (length(timezone) BETWEEN 1 AND 100),
    city_id uuid REFERENCES cities (id) ON DELETE RESTRICT,
    place_name text CHECK (length(btrim(place_name)) BETWEEN 1 AND 200),
    place_address text CHECK (length(btrim(place_address)) BETWEEN 1 AND 500),
    location geography(Point, 4326) CHECK (NOT ST_IsEmpty(location::geometry)),
    participation_mode text CHECK (participation_mode IN ('walk_in', 'free_registration', 'external_purchase')),
    capacity integer CHECK (capacity > 0),
    registration_opens_at timestamptz,
    registration_closes_at timestamptz,
    amount_minor integer CHECK (amount_minor >= 0),
    currency text CHECK (currency = 'RUB'),
    price_kind text CHECK (price_kind IN ('fixed', 'from')),
    purchase_url text CHECK (purchase_url LIKE 'https://%' AND length(purchase_url) <= 2048),
    published_at timestamptz,
    cancelled_at timestamptz,
    suspended_at timestamptz,
    moderation_blocked_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    search_text text GENERATED ALWAYS AS (
        lower(COALESCE(title, '') || ' ' || COALESCE(description, '') || ' ' || COALESCE(place_name, ''))
    ) STORED,
    FOREIGN KEY (organizer_id, venue_id) REFERENCES venues (organizer_id, id) ON DELETE NO ACTION DEFERRABLE,
    FOREIGN KEY (organizer_id, cover_asset_id) REFERENCES media_assets (organizer_id, id) ON DELETE NO ACTION DEFERRABLE,
    CHECK (ends_at > starts_at),
    CHECK (registration_closes_at > registration_opens_at),
    CHECK (registration_closes_at <= starts_at),
    CHECK ((status = 'draft') = (published_at IS NULL)),
    CHECK ((status = 'cancelled') = (cancelled_at IS NOT NULL)),
    CHECK (status = 'draft' OR (
        title IS NOT NULL AND description IS NOT NULL AND category_id IS NOT NULL
        AND starts_at IS NOT NULL AND ends_at IS NOT NULL AND timezone IS NOT NULL
        AND venue_id IS NOT NULL AND city_id IS NOT NULL AND place_name IS NOT NULL
        AND place_address IS NOT NULL AND location IS NOT NULL
        AND participation_mode IS NOT NULL AND amount_minor IS NOT NULL AND currency IS NOT NULL
        AND price_kind IS NOT NULL
        AND CASE participation_mode
            WHEN 'walk_in' THEN amount_minor = 0 AND price_kind = 'fixed' AND purchase_url IS NULL
                AND capacity IS NULL AND registration_opens_at IS NULL AND registration_closes_at IS NULL
            WHEN 'free_registration' THEN amount_minor = 0 AND price_kind = 'fixed' AND purchase_url IS NULL
                AND registration_opens_at IS NOT NULL AND registration_closes_at IS NOT NULL
            WHEN 'external_purchase' THEN amount_minor > 0 AND purchase_url IS NOT NULL
                AND capacity IS NULL AND registration_opens_at IS NULL AND registration_closes_at IS NULL
        END
    ))
);

CREATE INDEX events_organizer_list_idx ON events (organizer_id, updated_at DESC, id);
CREATE INDEX events_category_idx ON events (category_id) WHERE category_id IS NOT NULL;
CREATE INDEX events_city_idx ON events (city_id) WHERE city_id IS NOT NULL;
CREATE INDEX events_venue_idx ON events (organizer_id, venue_id) WHERE venue_id IS NOT NULL;
CREATE INDEX events_cover_idx ON events (organizer_id, cover_asset_id) WHERE cover_asset_id IS NOT NULL;
CREATE INDEX events_catalog_order_idx ON events (starts_at, id)
    WHERE status = 'published' AND suspended_at IS NULL AND moderation_blocked_at IS NULL;
CREATE INDEX events_catalog_time_idx ON events USING gist (tstzrange(starts_at, ends_at, '[)'))
    WHERE status = 'published' AND suspended_at IS NULL AND moderation_blocked_at IS NULL;
CREATE INDEX events_catalog_radius_idx ON events USING gist (location)
    WHERE status = 'published' AND suspended_at IS NULL AND moderation_blocked_at IS NULL;
CREATE INDEX events_catalog_map_idx ON events USING gist ((location::geometry))
    WHERE status = 'published' AND suspended_at IS NULL AND moderation_blocked_at IS NULL;
CREATE INDEX events_catalog_text_idx ON events USING gin (search_text gin_trgm_ops)
    WHERE status = 'published' AND suspended_at IS NULL AND moderation_blocked_at IS NULL;

CREATE TABLE registrations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id uuid NOT NULL REFERENCES events (id) ON DELETE CASCADE,
    participant_profile_id uuid NOT NULL REFERENCES participant_profiles (id) ON DELETE CASCADE,
    status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
    confirmed_at timestamptz NOT NULL DEFAULT now(),
    cancelled_at timestamptz,
    cancel_reason text CHECK (cancel_reason IN ('participant', 'event_cancelled')),
    UNIQUE (event_id, id),
    UNIQUE (participant_profile_id, id),
    CHECK ((status = 'cancelled' AND cancelled_at IS NOT NULL AND cancel_reason IS NOT NULL
        AND cancelled_at >= confirmed_at)
        OR (status = 'confirmed' AND cancelled_at IS NULL AND cancel_reason IS NULL))
);
CREATE UNIQUE INDEX registrations_one_confirmed_idx ON registrations (event_id, participant_profile_id)
    WHERE status = 'confirmed';
CREATE INDEX registrations_participant_list_idx ON registrations (participant_profile_id, confirmed_at DESC, id);

CREATE TABLE registration_requests (
    participant_profile_id uuid NOT NULL,
    operation text NOT NULL CHECK (operation IN ('register', 'cancel')),
    request_key uuid NOT NULL,
    registration_id uuid NOT NULL,
    response_status integer NOT NULL CHECK (response_status IN (200, 201) AND (operation = 'register' OR response_status = 200)),
    response jsonb NOT NULL CHECK (jsonb_typeof(response) = 'object'),
    expires_at timestamptz NOT NULL,
    PRIMARY KEY (participant_profile_id, operation, request_key),
    FOREIGN KEY (participant_profile_id, registration_id)
        REFERENCES registrations (participant_profile_id, id) ON DELETE CASCADE
);
CREATE INDEX registration_requests_registration_idx ON registration_requests (participant_profile_id, registration_id);
CREATE INDEX registration_requests_expires_idx ON registration_requests (expires_at);

CREATE TABLE event_revisions (
    event_id uuid REFERENCES events (id) ON DELETE CASCADE,
    version integer CHECK (version > 0),
    kind text NOT NULL CHECK (kind IN ('published', 'updated', 'cancelled', 'restored')),
    changed_by_account_id uuid REFERENCES accounts (id) ON DELETE SET NULL,
    changed_at timestamptz NOT NULL DEFAULT now(),
    changes jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(changes) = 'object'),
    PRIMARY KEY (event_id, version)
);
CREATE INDEX event_revisions_actor_idx ON event_revisions (changed_by_account_id) WHERE changed_by_account_id IS NOT NULL;

CREATE TABLE notification_jobs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id uuid NOT NULL,
    event_version integer NOT NULL,
    registration_id uuid NOT NULL,
    channel text NOT NULL CHECK (channel IN ('in_app', 'email')),
    state text NOT NULL CHECK (state IN ('pending', 'processing', 'delivered', 'failed', 'suppressed')),
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    available_at timestamptz NOT NULL DEFAULT now(),
    lease_until timestamptz,
    lease_token uuid,
    delivered_at timestamptz,
    read_at timestamptz,
    UNIQUE (event_id, event_version, registration_id, channel),
    FOREIGN KEY (event_id, event_version) REFERENCES event_revisions (event_id, version) ON DELETE CASCADE,
    FOREIGN KEY (event_id, registration_id) REFERENCES registrations (event_id, id) ON DELETE CASCADE,
    CHECK ((state = 'processing' AND lease_until IS NOT NULL AND lease_token IS NOT NULL)
        OR (state <> 'processing' AND lease_until IS NULL AND lease_token IS NULL)),
    CHECK ((state = 'delivered') = (delivered_at IS NOT NULL)),
    CHECK (channel <> 'in_app' OR state = 'delivered'),
    CHECK (read_at IS NULL OR channel = 'in_app')
);
CREATE INDEX notification_jobs_registration_idx ON notification_jobs (event_id, registration_id);
CREATE INDEX notification_jobs_inbox_idx ON notification_jobs (registration_id, created_at DESC, id) WHERE channel = 'in_app';
CREATE INDEX notification_jobs_queue_idx ON notification_jobs (available_at, id) WHERE channel = 'email' AND state = 'pending';
CREATE INDEX notification_jobs_retry_idx ON notification_jobs (lease_until, id) WHERE channel = 'email' AND state = 'processing';
