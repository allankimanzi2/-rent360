BEGIN;
ALTER TABLE payment_allocations ADD COLUMN reversed_at timestamptz, ADD COLUMN reversed_by bigint, ADD COLUMN reversal_reason text;
ALTER TABLE payment_allocations ADD CONSTRAINT allocation_reversal_user_fk FOREIGN KEY (workspace_id,reversed_by) REFERENCES app_users(workspace_id,id);
ALTER TABLE payment_allocations ADD CONSTRAINT allocation_reversal_consistency CHECK ((reversed_at IS NULL AND reversed_by IS NULL AND reversal_reason IS NULL) OR (reversed_at IS NOT NULL AND reversed_by IS NOT NULL AND reversal_reason IS NOT NULL AND length(trim(reversal_reason)) BETWEEN 10 AND 1000));
CREATE VIEW active_payment_allocations WITH (security_invoker=true) AS SELECT * FROM payment_allocations WHERE reversed_at IS NULL;
CREATE INDEX active_allocations_transaction_idx ON payment_allocations(workspace_id,bank_transaction_id) WHERE reversed_at IS NULL;
CREATE INDEX active_allocations_invoice_idx ON payment_allocations(workspace_id,invoice_id) WHERE reversed_at IS NULL;
COMMIT;
