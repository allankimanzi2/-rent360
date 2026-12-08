# Rent360 — database foundation (development only)
Requires Docker Engine with Docker Compose. From this directory:

```bash
printf 'POSTGRES_PASSWORD=%s\n' "$(openssl rand -hex 24)" > .env
chmod 600 .env
docker compose up -d
docker compose exec db psql -U rent360 -d rent360 -c 'SELECT * FROM portfolio_summary ORDER BY id;'
docker compose exec db psql -U rent360 -d rent360 -c 'SELECT sum(units), sum(potential_monthly_rent) FROM portfolio_summary;'
```
Expected total: 30 units, KES 590,000 potential monthly rent. All records are fictional. No real tenants or bank transactions are seeded. Initialization scripts run only on a fresh database volume. Do not delete a volume containing real data.

This is a database-only first milestone, not a deployed or production-ready app. Authentication, API, UI, bank import, payment posting, audit logging, backups and tenant/agent authorization still need implementation. Bank external IDs must be mapped from actual statement formats; do not assume all statements contain stable IDs. Database listens only on local loopback. Never commit .env or real statements. Keep demo and live databases separate.
