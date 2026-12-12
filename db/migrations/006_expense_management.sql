BEGIN;

ALTER TABLE expenses
ADD COLUMN category text NOT NULL DEFAULT 'other'
CHECK (
    category IN (
        'plumbing',
        'electrical',
        'cleaning',
        'security',
        'painting',
        'structural',
        'utilities',
        'agent_commission',
        'insurance',
        'taxes',
        'other'
    )
);

ALTER TABLE expenses
ADD COLUMN bank_transaction_id bigint;

ALTER TABLE expenses
ADD COLUMN recorded_by bigint;

ALTER TABLE expenses
ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE properties
ADD CONSTRAINT properties_workspace_id_unique
UNIQUE (workspace_id, id);

ALTER TABLE repairs
ADD CONSTRAINT repairs_workspace_id_unique
UNIQUE (workspace_id, id);

ALTER TABLE expenses
ADD CONSTRAINT expenses_workspace_property_fk
FOREIGN KEY (workspace_id, property_id)
REFERENCES properties(workspace_id, id);

ALTER TABLE expenses
ADD CONSTRAINT expenses_workspace_repair_fk
FOREIGN KEY (workspace_id, repair_id)
REFERENCES repairs(workspace_id, id);

ALTER TABLE expenses
ADD CONSTRAINT expenses_workspace_transaction_fk
FOREIGN KEY (workspace_id, bank_transaction_id)
REFERENCES bank_transactions(workspace_id, id);

ALTER TABLE expenses
ADD CONSTRAINT expenses_workspace_user_fk
FOREIGN KEY (workspace_id, recorded_by)
REFERENCES app_users(workspace_id, id);

CREATE UNIQUE INDEX expenses_unique_bank_transaction
ON expenses(bank_transaction_id)
WHERE bank_transaction_id IS NOT NULL;

CREATE INDEX expenses_property_date_idx
ON expenses(workspace_id, property_id, incurred_date);

CREATE INDEX repairs_workspace_status_idx
ON repairs(workspace_id, status);

COMMIT;
