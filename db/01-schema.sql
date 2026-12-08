BEGIN;
CREATE TABLE agents (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name text NOT NULL, email text, phone text);
CREATE TABLE properties (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name text NOT NULL, location text NOT NULL, kind text NOT NULL CHECK(kind IN ('plot','apartment')), ownership text NOT NULL CHECK(ownership IN ('whole','selected_units')), archived boolean NOT NULL DEFAULT false);
CREATE TABLE units (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, property_id bigint NOT NULL REFERENCES properties, agent_id bigint REFERENCES agents, code text NOT NULL UNIQUE, bedrooms integer NOT NULL CHECK(bedrooms>=0), monthly_rent numeric(14,2) NOT NULL CHECK(monthly_rent>=0), archived boolean NOT NULL DEFAULT false);
CREATE TABLE tenants (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name text NOT NULL, phone text, email text);
CREATE TABLE leases (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, unit_id bigint NOT NULL REFERENCES units, tenant_id bigint NOT NULL REFERENCES tenants, payment_reference text NOT NULL UNIQUE, start_date date NOT NULL, end_date date, monthly_rent numeric(14,2) NOT NULL CHECK(monthly_rent>=0), CHECK(end_date IS NULL OR end_date>=start_date));
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE leases ADD CONSTRAINT no_overlapping_leases EXCLUDE USING gist (unit_id WITH =, daterange(start_date,end_date,'[]') WITH &&);
CREATE TABLE invoices (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, lease_id bigint NOT NULL REFERENCES leases, period date NOT NULL CHECK(extract(day FROM period)=1), due_date date NOT NULL, amount numeric(14,2) NOT NULL CHECK(amount>0), UNIQUE(lease_id,period));
CREATE TABLE bank_accounts (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, bank_name text NOT NULL, label text NOT NULL, last_four varchar(4), UNIQUE(bank_name,label));
CREATE TABLE bank_transactions (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, account_id bigint NOT NULL REFERENCES bank_accounts, external_id text NOT NULL, posted_date date NOT NULL, amount numeric(14,2) NOT NULL CHECK(amount<>0), narration text NOT NULL DEFAULT '', UNIQUE(account_id,external_id));
CREATE TABLE repairs (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, unit_id bigint NOT NULL REFERENCES units, description text NOT NULL, status text NOT NULL DEFAULT 'reported' CHECK(status IN ('reported','approved','in_progress','completed','cancelled')), estimated_cost numeric(14,2) CHECK(estimated_cost>=0), reported_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE expenses (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, property_id bigint NOT NULL REFERENCES properties, repair_id bigint REFERENCES repairs, amount numeric(14,2) NOT NULL CHECK(amount>0), incurred_date date NOT NULL, description text NOT NULL);
-- Future allocation and agent remittance workflows require transactional posting logic.
CREATE VIEW portfolio_summary AS SELECT p.id,p.name,p.location,count(u.id) AS units,coalesce(sum(u.monthly_rent),0) AS potential_monthly_rent FROM properties p LEFT JOIN units u ON u.property_id=p.id AND NOT u.archived WHERE NOT p.archived GROUP BY p.id;
COMMIT;
