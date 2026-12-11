import "server-only";
import { requireOwner } from "@/lib/auth/session";
import { getPool } from "@/lib/db";

export interface DashboardSummary {
  total_properties: number;
  total_units: number;
  occupied_units: number;
  vacant_units: number;
  occupancy_rate: string;
  monthly_rent_potential: string;
  annual_rent_potential: string;
  total_agents: number;
  total_tenants: number;
  open_repairs: number;
}

export async function getDashboardSummary() {
  await requireOwner();
  const result = await getPool().query<DashboardSummary>(`
    WITH active_units AS (
      SELECT u.*
      FROM units u
      JOIN properties p ON p.id = u.property_id
      WHERE NOT u.archived AND NOT p.archived
    ),
    occupied AS (
      SELECT DISTINCT l.unit_id
      FROM leases l
      JOIN active_units u ON u.id = l.unit_id
      WHERE l.start_date <=
        (NOW() AT TIME ZONE 'Africa/Nairobi')::date
      AND (
        l.end_date IS NULL OR
        l.end_date >=
          (NOW() AT TIME ZONE 'Africa/Nairobi')::date
      )
    )
    SELECT
      (SELECT COUNT(*)::int
       FROM properties WHERE NOT archived)
        AS total_properties,

      COUNT(u.id)::int AS total_units,

      COUNT(o.unit_id)::int AS occupied_units,

      (COUNT(u.id) - COUNT(o.unit_id))::int
        AS vacant_units,

      COALESCE(
        ROUND(
          100.0 * COUNT(o.unit_id)
          / NULLIF(COUNT(u.id), 0), 2
        ), 0
      )::text AS occupancy_rate,

      COALESCE(SUM(u.monthly_rent), 0)::text
        AS monthly_rent_potential,

      (COALESCE(SUM(u.monthly_rent), 0) * 12)::text
        AS annual_rent_potential,

      (SELECT COUNT(*)::int FROM agents)
        AS total_agents,

      (SELECT COUNT(*)::int FROM tenants)
        AS total_tenants,

      (SELECT COUNT(*)::int
       FROM repairs r
       JOIN active_units au ON au.id = r.unit_id
       WHERE r.status NOT IN ('completed', 'cancelled'))
        AS open_repairs

    FROM active_units u
    LEFT JOIN occupied o ON o.unit_id = u.id
  `);

  return result.rows[0];
}
