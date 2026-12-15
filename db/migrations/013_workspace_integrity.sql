BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE units
ADD CONSTRAINT units_workspace_identity_key
UNIQUE (workspace_id, id);

ALTER TABLE tenants
ADD CONSTRAINT tenants_workspace_identity_key
UNIQUE (workspace_id, id);

ALTER TABLE leases
ADD CONSTRAINT leases_workspace_identity_key
UNIQUE (workspace_id, id);

ALTER TABLE bank_accounts
ADD CONSTRAINT bank_accounts_workspace_identity_key
UNIQUE (workspace_id, id);

ALTER TABLE units
ADD CONSTRAINT units_property_workspace_fk
FOREIGN KEY (workspace_id, property_id)
REFERENCES properties(workspace_id, id);

ALTER TABLE units
ADD CONSTRAINT units_agent_workspace_fk
FOREIGN KEY (workspace_id, agent_id)
REFERENCES agents(workspace_id, id);

ALTER TABLE leases
ADD CONSTRAINT leases_unit_workspace_fk
FOREIGN KEY (workspace_id, unit_id)
REFERENCES units(workspace_id, id);

ALTER TABLE leases
ADD CONSTRAINT leases_tenant_workspace_fk
FOREIGN KEY (workspace_id, tenant_id)
REFERENCES tenants(workspace_id, id);

ALTER TABLE invoices
ADD CONSTRAINT invoices_lease_workspace_fk
FOREIGN KEY (workspace_id, lease_id)
REFERENCES leases(workspace_id, id);

ALTER TABLE bank_transactions
ADD CONSTRAINT transactions_account_workspace_fk
FOREIGN KEY (workspace_id, account_id)
REFERENCES bank_accounts(workspace_id, id);

ALTER TABLE repairs
ADD CONSTRAINT repairs_unit_workspace_fk
FOREIGN KEY (workspace_id, unit_id)
REFERENCES units(workspace_id, id);

ALTER TABLE security_events
ADD CONSTRAINT security_events_account_workspace_fk
FOREIGN KEY (workspace_id, user_id)
REFERENCES app_users(workspace_id, id);

ALTER VIEW portfolio_summary
SET (security_invoker = true);

COMMIT;
