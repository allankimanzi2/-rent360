import "server-only";
import { requireOwner } from "@/lib/auth/session";
import { getPool } from "@/lib/db";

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
  await requireOwner();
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
          AND l.start_date <=
            (NOW() AT TIME ZONE 'Africa/Nairobi')::date
          AND (
            l.end_date IS NULL
            OR l.end_date >=
              (NOW() AT TIME ZONE 'Africa/Nairobi')::date
          )
      ) AS occupied
    FROM units u
    JOIN properties p ON p.id = u.property_id
    LEFT JOIN agents a ON a.id = u.agent_id
    WHERE NOT u.archived
      AND NOT p.archived
      AND ($1::bigint IS NULL OR u.property_id = $1::bigint)
    ORDER BY p.name, u.code
  `, [propertyId ?? null]);

  return result.rows;
}
