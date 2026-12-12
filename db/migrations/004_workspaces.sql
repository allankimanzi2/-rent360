BEGIN;

CREATE TABLE workspaces (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL,
    slug text NOT NULL UNIQUE,
    currency varchar(3) NOT NULL DEFAULT 'KES',
    timezone text NOT NULL DEFAULT 'Africa/Nairobi',
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO workspaces (name, slug)
VALUES ('Demonstration Portfolio', 'demo-portfolio');

ALTER TABLE app_users
ADD COLUMN workspace_id bigint REFERENCES workspaces(id);

UPDATE app_users
SET workspace_id = (
    SELECT id FROM workspaces
    WHERE slug = 'demo-portfolio'
)
WHERE role IN ('owner', 'agent');

ALTER TABLE app_users
ADD CONSTRAINT app_users_workspace_required
CHECK (
    role = 'super_admin'
    OR workspace_id IS NOT NULL
);

DO $$
DECLARE
    table_name text;
    workspace bigint;
BEGIN
    SELECT id INTO workspace
    FROM workspaces
    WHERE slug = 'demo-portfolio';

    FOREACH table_name IN ARRAY ARRAY[
        'properties',
        'units',
        'agents',
        'tenants',
        'leases',
        'invoices',
        'bank_accounts',
        'bank_transactions',
        'repairs',
        'expenses'
    ]
    LOOP
        EXECUTE format(
            'ALTER TABLE %I ADD COLUMN workspace_id bigint REFERENCES workspaces(id)',
            table_name
        );

        EXECUTE format(
            'UPDATE %I SET workspace_id = $1',
            table_name
        ) USING workspace;

        EXECUTE format(
            'ALTER TABLE %I ALTER COLUMN workspace_id SET NOT NULL',
            table_name
        );

        EXECUTE format(
            'CREATE INDEX %I ON %I(workspace_id)',
            table_name || '_workspace_idx',
            table_name
        );
    END LOOP;
END $$;

CREATE INDEX app_users_workspace_idx
ON app_users(workspace_id);

CREATE OR REPLACE VIEW portfolio_summary AS
SELECT
    p.id,
    p.name,
    p.location,
    count(u.id) AS units,
    coalesce(sum(u.monthly_rent), 0)
        AS potential_monthly_rent,
    p.workspace_id
FROM properties p
LEFT JOIN units u
    ON u.property_id = p.id
    AND u.workspace_id = p.workspace_id
    AND NOT u.archived
WHERE NOT p.archived
GROUP BY p.id;

COMMIT;
