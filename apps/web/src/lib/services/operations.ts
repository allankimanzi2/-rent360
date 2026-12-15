import "server-only";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface Repair {
  id: string;
  property_id: string;
  property_name: string;
  unit_code: string;
  description: string;
  status: string;
  estimated_cost: string | null;
  actual_cost: string;
  reported_at: string;
}

export interface Expense {
  id: string;
  property_name: string;
  category: string;
  description: string;
  incurred_date: string;
  amount: string;
  external_id: string | null;
}

export interface BankDebit {
  id: string;
  external_id: string;
  posted_date: string;
  narration: string;
  amount: string;
}

export interface PropertyFinance {
  id: string;
  name: string;
  collected: string;
  expenses: string;
  matched_expenses: string;
  net: string;
}

export async function getRepairs() {
  const user = await requireOwner();

  const result = await getPool().query<Repair>(`
    SELECT
      r.id::text,
      p.id::text AS property_id,
      p.name AS property_name,
      u.code AS unit_code,
      r.description,
      r.status,
      r.estimated_cost::text,
      COALESCE(SUM(e.amount), 0)::text
        AS actual_cost,
      r.reported_at::text

    FROM repairs r

    JOIN units u
      ON u.id = r.unit_id
      AND u.workspace_id = r.workspace_id

    JOIN properties p
      ON p.id = u.property_id
      AND p.workspace_id = r.workspace_id

    LEFT JOIN active_expenses e
      ON e.repair_id = r.id
      AND e.workspace_id = r.workspace_id
      AND e.property_id = p.id

    WHERE r.workspace_id = $1

    GROUP BY r.id, p.id, u.code

    ORDER BY r.reported_at DESC
  `, [user.workspace_id]);

  return result.rows;
}

export async function getExpenses() {
  const user = await requireOwner();

  const result = await getPool().query<Expense>(`
    SELECT
      e.id::text,
      p.name AS property_name,
      e.category,
      e.description,
      e.incurred_date::text,
      e.amount::text,
      b.external_id

    FROM active_expenses e

    JOIN properties p
      ON p.id = e.property_id
      AND p.workspace_id = e.workspace_id

    LEFT JOIN bank_transactions b
      ON b.id = e.bank_transaction_id
      AND b.workspace_id = e.workspace_id

    WHERE e.workspace_id = $1

    ORDER BY e.incurred_date DESC, e.id DESC
  `, [user.workspace_id]);

  return result.rows;
}

export async function getAvailableDebits() {
  const user = await requireOwner();

  const result = await getPool().query<BankDebit>(`
    SELECT
      b.id::text,
      b.external_id,
      b.posted_date::text,
      b.narration,
      ABS(b.amount)::text AS amount

    FROM bank_transactions b

    WHERE b.workspace_id = $1
      AND b.amount < 0

      AND NOT EXISTS (
        SELECT 1
        FROM active_expenses e
        WHERE e.bank_transaction_id = b.id
          AND e.workspace_id = b.workspace_id
      )

    ORDER BY b.posted_date DESC
  `, [user.workspace_id]);

  return result.rows;
}

export async function getPropertyFinance() {
  const user = await requireOwner();

  const result = await getPool().query<PropertyFinance>(`
    WITH collections AS (
      SELECT
        u.property_id,
        SUM(a.amount) AS collected

      FROM active_payment_allocations a

      JOIN invoices i
        ON i.id = a.invoice_id
        AND i.workspace_id = a.workspace_id

      JOIN leases l
        ON l.id = i.lease_id
        AND l.workspace_id = a.workspace_id

      JOIN units u
        ON u.id = l.unit_id
        AND u.workspace_id = a.workspace_id

      WHERE a.workspace_id = $1

      GROUP BY u.property_id
    ),

    costs AS (
      SELECT
        property_id,
        SUM(amount) AS expenses,
        COALESCE(
          SUM(amount) FILTER (
            WHERE bank_transaction_id IS NOT NULL
          ), 0
        ) AS matched_expenses

      FROM active_expenses

      WHERE workspace_id = $1

      GROUP BY property_id
    )

    SELECT
      p.id::text,
      p.name,

      COALESCE(c.collected, 0)::text
        AS collected,

      COALESCE(e.expenses, 0)::text
        AS expenses,

      COALESCE(e.matched_expenses, 0)::text
        AS matched_expenses,

      (
        COALESCE(c.collected, 0) -
        COALESCE(e.matched_expenses, 0)
      )::text AS net

    FROM properties p

    LEFT JOIN collections c
      ON c.property_id = p.id

    LEFT JOIN costs e
      ON e.property_id = p.id

    WHERE p.workspace_id = $1

    ORDER BY p.name
  `, [user.workspace_id]);

  return result.rows;
}
