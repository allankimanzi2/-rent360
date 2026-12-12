import "server-only";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface Lease {
  id: string;
  unit_id: string;
  tenant_id: string;
  tenant_name: string;
  unit_code: string;
  property_name: string;
  payment_reference: string;
  start_date: string;
  end_date: string | null;
  monthly_rent: string;
  status: "active" | "upcoming" | "expired";
}

export async function getLeases() {
  const user = await requireOwner();

  const result = await getPool().query<Lease>(`
    SELECT
      l.id::text AS id,
      l.unit_id::text,
      l.tenant_id::text,
      t.name AS tenant_name,
      u.code AS unit_code,
      p.name AS property_name,
      l.payment_reference,
      l.start_date::text,
      l.end_date::text,
      l.monthly_rent::text,

      CASE
        WHEN l.start_date >
          (NOW() AT TIME ZONE 'Africa/Nairobi')::date
          THEN 'upcoming'

        WHEN l.end_date IS NOT NULL
          AND l.end_date <
          (NOW() AT TIME ZONE 'Africa/Nairobi')::date
          THEN 'expired'

        ELSE 'active'
      END AS status

    FROM leases l

    JOIN tenants t
      ON t.id = l.tenant_id
      AND t.workspace_id = l.workspace_id

    JOIN units u
      ON u.id = l.unit_id
      AND u.workspace_id = l.workspace_id

    JOIN properties p
      ON p.id = u.property_id
      AND p.workspace_id = l.workspace_id

    WHERE l.workspace_id = $1

    ORDER BY l.start_date DESC, l.id DESC
  `, [user.workspace_id]);

  return result.rows;
}
