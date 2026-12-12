import "server-only";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface Invoice {
  id: string;
  invoice_number: string;
  lease_id: string;
  tenant_name: string;
  property_name: string;
  unit_code: string;
  payment_reference: string;
  period: string;
  due_date: string;
  amount: string;
  status: "issued" | "past_due";
}

export async function getInvoices() {
  const user = await requireOwner();

  const result = await getPool().query<Invoice>(`
    SELECT
      i.id::text AS id,

      'INV-' || i.id::text
        AS invoice_number,

      l.id::text AS lease_id,
      t.name AS tenant_name,
      p.name AS property_name,
      u.code AS unit_code,
      l.payment_reference,
      i.period::text,
      i.due_date::text,
      i.amount::text,

      CASE
        WHEN i.due_date <
          (NOW() AT TIME ZONE 'Africa/Nairobi')::date
          THEN 'past_due'
        ELSE 'issued'
      END AS status

    FROM invoices i

    JOIN leases l
      ON l.id = i.lease_id
      AND l.workspace_id = i.workspace_id

    JOIN tenants t
      ON t.id = l.tenant_id
      AND t.workspace_id = i.workspace_id

    JOIN units u
      ON u.id = l.unit_id
      AND u.workspace_id = i.workspace_id

    JOIN properties p
      ON p.id = u.property_id
      AND p.workspace_id = i.workspace_id

    WHERE i.workspace_id = $1

    ORDER BY i.period DESC, i.id DESC
  `, [user.workspace_id]);

  return result.rows;
}
