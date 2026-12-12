import "server-only";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface PropertySummary {
  id: string;
  name: string;
  location: string;
  kind: string;
  ownership: string;
  units: number;
  potential_monthly_rent: string;
}

export async function getProperties() {
  const user = await requireOwner();

  const result = await getPool().query<PropertySummary>(`
    SELECT
      s.id::text AS id,
      s.name,
      s.location,
      p.kind,
      p.ownership,
      s.units::int AS units,
      s.potential_monthly_rent::text
    FROM portfolio_summary s
    JOIN properties p ON p.id = s.id
    WHERE s.workspace_id = $1
      AND p.workspace_id = $1
    ORDER BY s.name
  `, [user.workspace_id]);

  return result.rows;
}

export async function getProperty(id: string) {
  if (
    !/^[1-9][0-9]{0,18}$/.test(id) ||
    BigInt(id) > BigInt("9223372036854775807")
  ) {
    return null;
  }

  const user = await requireOwner();

  const result = await getPool().query<PropertySummary>(`
    SELECT
      s.id::text AS id,
      s.name,
      s.location,
      p.kind,
      p.ownership,
      s.units::int AS units,
      s.potential_monthly_rent::text
    FROM portfolio_summary s
    JOIN properties p ON p.id = s.id
    WHERE s.id = $1
      AND s.workspace_id = $2
      AND p.workspace_id = $2
  `, [id, user.workspace_id]);

  return result.rows[0] ?? null;
}
