import "server-only";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface RentalUnit {
  id: string;
  property_id: string;
  property_name: string;
  code: string;
  bedrooms: number;
  monthly_rent: string;
  agent_name: string | null;
  occupied: boolean;
}

export async function getUnits(propertyId?: string) {
  const user = await requireOwner();

  const result = await getPool().query<RentalUnit>(`
    SELECT
      u.id::text AS id,
      u.property_id::text AS property_id,
      p.name AS property_name,
      u.code,
      u.bedrooms,
      u.monthly_rent::text,
      a.name AS agent_name,
      EXISTS (
        SELECT 1
        FROM leases l
        WHERE l.unit_id = u.id
          AND l.workspace_id = $1
          AND l.start_date <=
            (NOW() AT TIME ZONE 'Africa/Nairobi')::date
          AND (
            l.end_date IS NULL
            OR l.end_date >=
              (NOW() AT TIME ZONE 'Africa/Nairobi')::date
          )
      ) AS occupied
    FROM units u
    JOIN properties p
      ON p.id = u.property_id
      AND p.workspace_id = $1
    LEFT JOIN agents a
      ON a.id = u.agent_id
      AND a.workspace_id = $1
    WHERE u.workspace_id = $1
      AND NOT u.archived
      AND NOT p.archived
      AND (
        $2::bigint IS NULL
        OR u.property_id = $2::bigint
      )
    ORDER BY p.name, u.code
  `, [user.workspace_id, propertyId ?? null]);

  return result.rows;
}
