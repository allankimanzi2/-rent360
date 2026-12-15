BEGIN;
ALTER TABLE agent_remittances ADD CONSTRAINT remittance_workspace_id_unique UNIQUE(workspace_id,id);
CREATE TABLE remittance_verifications (
 workspace_id bigint NOT NULL REFERENCES workspaces(id),
 remittance_id bigint PRIMARY KEY,
 bank_transaction_id bigint NOT NULL UNIQUE,
 verified_by bigint NOT NULL,
 verified_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(workspace_id,remittance_id) REFERENCES agent_remittances(workspace_id,id),
 FOREIGN KEY(workspace_id,bank_transaction_id) REFERENCES bank_transactions(workspace_id,id),
 FOREIGN KEY(workspace_id,verified_by) REFERENCES app_users(workspace_id,id)
);
COMMIT;
