BEGIN;
CREATE TABLE agent_remittances (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 workspace_id bigint NOT NULL REFERENCES workspaces(id),
 agent_id bigint NOT NULL,
 reference text NOT NULL CHECK (length(reference) BETWEEN 1 AND 150),
 deposit_date date NOT NULL,
 amount numeric(14,2) NOT NULL CHECK(amount > 0),
 note text NOT NULL DEFAULT '',
 status text NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted','reviewed','rejected')),
 review_note text,
 reviewed_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY (workspace_id,agent_id) REFERENCES agents(workspace_id,id),
 UNIQUE(workspace_id,agent_id,reference)
);
COMMIT;
