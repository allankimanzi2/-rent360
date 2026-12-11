BEGIN;

CREATE TABLE IF NOT EXISTS app_users (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    name text NOT NULL,

    email text NOT NULL UNIQUE
        CHECK (email = lower(btrim(email))),

    password_hash text NOT NULL,

    role text NOT NULL DEFAULT 'owner'
        CHECK (role IN ('super_admin', 'owner', 'agent')),

    active boolean NOT NULL DEFAULT true,

    failed_attempts integer NOT NULL DEFAULT 0,

    locked_until timestamptz,

    created_at timestamptz NOT NULL DEFAULT now(),

    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS app_sessions (
    token_hash text PRIMARY KEY,

    user_id bigint NOT NULL
        REFERENCES app_users(id) ON DELETE CASCADE,

    expires_at timestamptz NOT NULL,

    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS app_sessions_user_idx
ON app_sessions(user_id);

CREATE INDEX IF NOT EXISTS app_sessions_expiry_idx
ON app_sessions(expires_at);

COMMIT;
