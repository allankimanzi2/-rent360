BEGIN;
ALTER TABLE expenses ADD COLUMN voided_at timestamptz, ADD COLUMN voided_by bigint, ADD COLUMN void_reason text;
ALTER TABLE expenses ADD CONSTRAINT expense_void_user_fk FOREIGN KEY (workspace_id,voided_by) REFERENCES app_users(workspace_id,id);
ALTER TABLE expenses ADD CONSTRAINT expense_void_consistency CHECK ((voided_at IS NULL AND voided_by IS NULL AND void_reason IS NULL) OR (voided_at IS NOT NULL AND voided_by IS NOT NULL AND void_reason IS NOT NULL AND length(btrim(void_reason)) BETWEEN 10 AND 1000));
DROP INDEX expenses_unique_bank_transaction;
CREATE UNIQUE INDEX expenses_unique_bank_transaction ON expenses(bank_transaction_id) WHERE bank_transaction_id IS NOT NULL AND voided_at IS NULL;
CREATE VIEW active_expenses WITH (security_invoker=true) AS SELECT * FROM expenses WHERE voided_at IS NULL;
COMMIT;
