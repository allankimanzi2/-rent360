BEGIN;

CREATE TABLE IF NOT EXISTS security_events (
    id bigint GENERATED ALWAYS AS IDENTITY
        PRIMARY KEY,

    workspace_id bigint NOT NULL
        REFERENCES workspaces(id),

    user_id bigint NOT NULL
        REFERENCES app_users(id),

    event_type text NOT NULL
        CHECK (
            event_type IN (
                'password_changed',
                'password_change_failed',
                'sessions_revoked'
            )
        ),

    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS security_events_user_idx
ON security_events(workspace_id, user_id, created_at DESC);

COMMIT;
