import "server-only";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface Deposit {
  id: string;
  external_id: string;
  posted_date: string;
  narration: string;
  amount: string;
  allocated: string;
  available: string;
}

export interface ReconInvoice {
  id: string;
  tenant_name: string;
  property_name: string;
  unit_code: string;
  period: string;
  due_date: string;
  amount: string;
  paid: string;
  outstanding: string;
  past_due: boolean;
}

export interface Allocation {
  id: string;
  external_id: string;
  invoice_id: string;
  tenant_name: string;
  amount: string;
  note: string;
  created_at: string;
}

export async function getReconciliation() {
  const user = await requireOwner();
  const client = await getPool().connect();

  try {
    await client.query(
      "BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY"
    );

    const deposits = await client.query<Deposit>(`
      SELECT
        t.id::text,
        t.external_id,
        t.posted_date::text,
        t.narration,
        t.amount::text,

        COALESCE(SUM(a.amount), 0)::text
          AS allocated,

        (
          t.amount - COALESCE(SUM(a.amount), 0)
        )::text AS available

      FROM bank_transactions t

      JOIN bank_accounts b
        ON b.id = t.account_id
        AND b.workspace_id = t.workspace_id

      LEFT JOIN active_payment_allocations a
        ON a.bank_transaction_id = t.id
        AND a.workspace_id = t.workspace_id

      WHERE t.workspace_id = $1
        AND t.amount > 0

      GROUP BY t.id

      ORDER BY t.posted_date DESC, t.id DESC
    `, [user.workspace_id]);

    const invoices = await client.query<ReconInvoice>(`
      SELECT
        i.id::text,
        t.name AS tenant_name,
        p.name AS property_name,
        u.code AS unit_code,
        i.period::text,
        i.due_date::text,
        i.amount::text,

        COALESCE(SUM(a.amount), 0)::text AS paid,

        (
          i.amount - COALESCE(SUM(a.amount), 0)
        )::text AS outstanding,

        i.due_date <
          (NOW() AT TIME ZONE 'Africa/Nairobi')::date
          AS past_due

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

      LEFT JOIN active_payment_allocations a
        ON a.invoice_id = i.id
        AND a.workspace_id = i.workspace_id

      WHERE i.workspace_id = $1

      GROUP BY i.id, t.name, p.name, u.code

      ORDER BY i.period DESC, i.id DESC
    `, [user.workspace_id]);

    const allocations = await client.query<Allocation>(`
      SELECT
        a.id::text,
        b.external_id,
        i.id::text AS invoice_id,
        t.name AS tenant_name,
        a.amount::text,
        a.note,
        a.created_at::text

      FROM active_payment_allocations a

      JOIN bank_transactions b
        ON b.id = a.bank_transaction_id
        AND b.workspace_id = a.workspace_id

      JOIN invoices i
        ON i.id = a.invoice_id
        AND i.workspace_id = a.workspace_id

      JOIN leases l
        ON l.id = i.lease_id
        AND l.workspace_id = a.workspace_id

      JOIN tenants t
        ON t.id = l.tenant_id
        AND t.workspace_id = a.workspace_id

      WHERE a.workspace_id = $1

      ORDER BY a.id DESC
      LIMIT 1000
    `, [user.workspace_id]);

    await client.query("COMMIT");

    return {
      deposits: deposits.rows,
      invoices: invoices.rows,
      allocations: allocations.rows,
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
