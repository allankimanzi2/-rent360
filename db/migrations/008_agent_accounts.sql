BEGIN;
ALTER TABLE agents ADD CONSTRAINT agents_workspace_id_unique UNIQUE (workspace_id,id);
ALTER TABLE app_users ADD COLUMN agent_id bigint;
ALTER TABLE app_users ADD CONSTRAINT app_users_agent_workspace_fk FOREIGN KEY (workspace_id,agent_id) REFERENCES agents(workspace_id,id);
ALTER TABLE app_users ADD CONSTRAINT app_users_agent_role_check CHECK ((role = 'agent' AND agent_id IS NOT NULL AND workspace_id IS NOT NULL) OR (role <> 'agent' AND agent_id IS NULL));
CREATE UNIQUE INDEX app_users_one_account_per_agent ON app_users(workspace_id,agent_id) WHERE agent_id IS NOT NULL;
COMMIT;
