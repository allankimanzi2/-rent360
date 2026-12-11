import "server-only";
import { requireOwner } from "@/lib/auth/session";
import { getPool } from "@/lib/db";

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
  await requireOwner();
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
    ORDER BY s.name
  `);

  return result.rows;
}
