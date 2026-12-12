BEGIN;

ALTER TABLE bank_transactions
ADD CONSTRAINT bank_transactions_workspace_id_unique
UNIQUE (workspace_id, id);

ALTER TABLE invoices
ADD CONSTRAINT invoices_workspace_id_unique
UNIQUE (workspace_id, id);

ALTER TABLE app_users
ADD CONSTRAINT app_users_workspace_id_unique
UNIQUE (workspace_id, id);

CREATE TABLE payment_allocations (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    workspace_id bigint NOT NULL
        REFERENCES workspaces(id),

    bank_transaction_id bigint NOT NULL,

    invoice_id bigint NOT NULL,

    amount numeric(14,2) NOT NULL
        CHECK (amount > 0),

    allocated_by bigint NOT NULL,

    note text NOT NULL DEFAULT '',

    created_at timestamptz NOT NULL DEFAULT now(),

    FOREIGN KEY (workspace_id, bank_transaction_id)
        REFERENCES bank_transactions(workspace_id, id),

    FOREIGN KEY (workspace_id, invoice_id)
        REFERENCES invoices(workspace_id, id),

    FOREIGN KEY (workspace_id, allocated_by)
        REFERENCES app_users(workspace_id, id)
);

CREATE INDEX payment_allocations_transaction_idx
ON payment_allocations(workspace_id, bank_transaction_id);

CREATE INDEX payment_allocations_invoice_idx
ON payment_allocations(workspace_id, invoice_id);

COMMIT;
