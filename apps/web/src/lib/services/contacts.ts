import "server-only";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export type ContactKind = "agents" | "tenants";

export interface Contact {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  unit_count: number;
  property_count: number;
  monthly_potential: string;
}

export async function getContacts(kind: ContactKind) {
  const user = await requireOwner();

  if (kind === "agents") {
    const result = await getPool().query<Contact>(`
      SELECT
        a.id::text AS id,
        a.name,
        a.email,
        a.phone,
        COUNT(u.id)::int AS unit_count,
        COUNT(DISTINCT u.property_id)::int
          AS property_count,
        COALESCE(SUM(u.monthly_rent), 0)::text
          AS monthly_potential
      FROM agents a
      LEFT JOIN units u
        ON u.agent_id = a.id
        AND u.workspace_id = a.workspace_id
        AND NOT u.archived
        AND EXISTS (
          SELECT 1
          FROM properties p
          WHERE p.id = u.property_id
            AND p.workspace_id = a.workspace_id
            AND NOT p.archived
        )
      WHERE a.workspace_id = $1
      GROUP BY a.id
      ORDER BY a.name, a.id
    `, [user.workspace_id]);

    return result.rows;
  }

  if (kind !== "tenants") {
    throw new Error("Invalid contact type");
  }

  const result = await getPool().query<Contact>(`
    SELECT
      t.id::text AS id,
      t.name,
      t.email,
      t.phone,
      COUNT(DISTINCT u.id)::int AS unit_count,
      COUNT(DISTINCT p.id)::int AS property_count,
      '0'::text AS monthly_potential
    FROM tenants t
    LEFT JOIN leases l
      ON l.tenant_id = t.id
      AND l.workspace_id = t.workspace_id
      AND l.start_date <=
        (NOW() AT TIME ZONE 'Africa/Nairobi')::date
      AND (
        l.end_date IS NULL
        OR l.end_date >=
          (NOW() AT TIME ZONE 'Africa/Nairobi')::date
      )
    LEFT JOIN units u
      ON u.id = l.unit_id
      AND u.workspace_id = t.workspace_id
      AND NOT u.archived
      AND EXISTS (
        SELECT 1 FROM properties p
        WHERE p.id = u.property_id
          AND p.workspace_id = t.workspace_id
          AND NOT p.archived
      )
    LEFT JOIN properties p
      ON p.id = u.property_id
      AND p.workspace_id = t.workspace_id
    WHERE t.workspace_id = $1
    GROUP BY t.id
    ORDER BY t.name, t.id
  `, [user.workspace_id]);

  return result.rows;
}

export async function getContact(
  kind: ContactKind,
  id: string
) {
  if (
    !/^[1-9][0-9]{0,18}$/.test(id) ||
    BigInt(id) > BigInt("9223372036854775807")
  ) {
    return null;
  }

  const contacts = await getContacts(kind);

  return contacts.find(contact => contact.id === id)
    ?? null;
}
