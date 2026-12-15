BEGIN;

CREATE ROLE rent360_app
    LOGIN
    NOSUPERUSER
    NOCREATEDB
    NOCREATEROLE
    NOREPLICATION
    NOBYPASSRLS
    NOINHERIT
    CONNECTION LIMIT 20;

REVOKE CREATE ON SCHEMA public FROM PUBLIC;

GRANT CONNECT ON DATABASE rent360
TO rent360_app;

GRANT USAGE ON SCHEMA public
TO rent360_app;

-- Workspace personalization

GRANT SELECT, UPDATE ON workspaces
TO rent360_app;

-- Authentication and session management

GRANT SELECT, INSERT, UPDATE ON app_users
TO rent360_app;

GRANT SELECT, INSERT, DELETE ON app_sessions
TO rent360_app;

GRANT SELECT, INSERT ON security_events
TO rent360_app;

-- Core portfolio management

GRANT SELECT, INSERT, UPDATE ON
    properties,
    units,
    agents,
    tenants,
    leases,
    repairs
TO rent360_app;

-- Banking and invoicing

GRANT SELECT, INSERT ON invoices
TO rent360_app;

GRANT SELECT, INSERT, UPDATE ON bank_accounts
TO rent360_app;

GRANT SELECT, INSERT ON bank_transactions
TO rent360_app;

-- Required for transaction-level row locking

GRANT UPDATE (id) ON bank_transactions
TO rent360_app;

GRANT UPDATE (id) ON invoices
TO rent360_app;

-- Financial allocations and corrections

GRANT SELECT, INSERT ON payment_allocations
TO rent360_app;

GRANT UPDATE (
    reversed_at,
    reversed_by,
    reversal_reason
) ON payment_allocations
TO rent360_app;

GRANT SELECT, INSERT ON expenses
TO rent360_app;

GRANT UPDATE (
    voided_at,
    voided_by,
    void_reason
) ON expenses
TO rent360_app;

-- Agent remittance operations

GRANT SELECT, INSERT, UPDATE ON agent_remittances
TO rent360_app;

GRANT SELECT, INSERT ON remittance_verifications
TO rent360_app;

-- Reporting views

GRANT SELECT ON
    portfolio_summary,
    active_payment_allocations,
    active_expenses
TO rent360_app;

-- Identity sequence access

GRANT USAGE ON ALL SEQUENCES IN SCHEMA public
TO rent360_app;

COMMIT;