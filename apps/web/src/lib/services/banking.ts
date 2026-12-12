import "server-only";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface BankAccount {
  id: string;
  bank_name: string;
  label: string;
  last_four: string | null;
  transaction_count: number;
  credits: string;
  debits: string;
  net_movement: string;
}

export interface BankTransaction {
  id: string;
  account_id: string;
  bank_name: string;
  account_label: string;
  external_id: string;
  posted_date: string;
  amount: string;
  narration: string;
}

export async function getBankAccounts() {
  const user = await requireOwner();

  const result = await getPool().query<BankAccount>(`
    SELECT
      a.id::text AS id,
      a.bank_name,
      a.label,
      a.last_four,

      COUNT(t.id)::int AS transaction_count,

      COALESCE(
        SUM(t.amount) FILTER (
          WHERE t.amount > 0
        ), 0
      )::text AS credits,

      ABS(COALESCE(
        SUM(t.amount) FILTER (
          WHERE t.amount < 0
        ), 0
      ))::text AS debits,

      COALESCE(
        SUM(t.amount), 0
      )::text AS net_movement

    FROM bank_accounts a

    LEFT JOIN bank_transactions t
      ON t.account_id = a.id
      AND t.workspace_id = a.workspace_id

    WHERE a.workspace_id = $1

    GROUP BY a.id

    ORDER BY a.bank_name, a.label
  `, [user.workspace_id]);

  return result.rows;
}

export async function getBankTransactions() {
  const user = await requireOwner();

  const result = await getPool().query<BankTransaction>(`
    SELECT
      t.id::text AS id,
      a.id::text AS account_id,
      a.bank_name,
      a.label AS account_label,
      t.external_id,
      t.posted_date::text,
      t.amount::text,
      t.narration

    FROM bank_transactions t

    JOIN bank_accounts a
      ON a.id = t.account_id
      AND a.workspace_id = t.workspace_id

    WHERE t.workspace_id = $1

    ORDER BY
      t.posted_date DESC,
      t.id DESC

    LIMIT 1000
  `, [user.workspace_id]);

  return result.rows;
}
