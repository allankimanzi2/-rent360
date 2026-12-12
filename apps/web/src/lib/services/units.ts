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
export async function getUnit(id: string) {
  const user = await requireOwner();

  if (
    !/^[1-9][0-9]{0,18}$/.test(id) ||
    BigInt(id) > BigInt("9223372036854775807")
  ) {
    return null;
  }

  const result = await getPool().query<{
    id: string;
    property_id: string;
    agent_id: string | null;
    code: string;
    bedrooms: number;
    monthly_rent: string;
  }>(`
    SELECT
      u.id::text AS id,
      u.property_id::text AS property_id,
      u.agent_id::text AS agent_id,
      u.code,
      u.bedrooms,
      u.monthly_rent::text
    FROM units u
    JOIN properties p
      ON p.id = u.property_id
      AND p.workspace_id = u.workspace_id
    WHERE u.id = $1
      AND u.workspace_id = $2
      AND NOT u.archived
      AND NOT p.archived
  `, [id, user.workspace_id]);

  return result.rows[0] ?? null;
}

export async function getAgentOptions() {
  const user = await requireOwner();

  const result = await getPool().query<{
    id: string;
    name: string;
  }>(`
    SELECT id::text AS id, name
    FROM agents
    WHERE workspace_id = $1
    ORDER BY name
  `, [user.workspace_id]);

  return result.rows;
}