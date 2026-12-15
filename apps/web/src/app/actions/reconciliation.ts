"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface ReconciliationState {
  error: string | null;
  message: string | null;
}

const idSchema = z.string().refine(id =>
  /^[1-9][0-9]{0,18}$/.test(id) &&
  BigInt(id) <= BigInt("9223372036854775807")
);

const allocationSchema = z.object({
  transaction_id: idSchema,
  invoice_id: idSchema,

  amount: z.string()
    .trim()
    .regex(/^\d{1,12}(\.\d{1,2})?$/)
    .refine(value => Number(value) > 0),

  note: z.string().trim().max(500),
});

export async function allocatePayment(
  previousState: ReconciliationState,
  formData: FormData
): Promise<ReconciliationState> {
  void previousState;

  const user = await requireOwner();

  const parsed = allocationSchema.safeParse({
    transaction_id: formData.get("transaction_id"),
    invoice_id: formData.get("invoice_id"),
    amount: formData.get("amount"),
    note: formData.get("note"),
  });

  if (!parsed.success) {
    return {
      error: "Check the deposit, invoice and payment amount.",
      message: null,
    };
  }

  const data = parsed.data;
  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    // Always acquire locks in the same order:
    // bank transaction first, invoice second.

    const deposit = await client.query(`
      SELECT id
      FROM bank_transactions
      WHERE id = $1
        AND workspace_id = $2
        AND amount > 0
      FOR UPDATE
    `, [
      data.transaction_id,
      user.workspace_id,
    ]);

    if (!deposit.rowCount) {
      await client.query("ROLLBACK");

      return {
        error: "Invalid deposit or access denied.",
        message: null,
      };
    }

    const invoice = await client.query(`
      SELECT id
      FROM invoices
      WHERE id = $1
        AND workspace_id = $2
      FOR UPDATE
    `, [
      data.invoice_id,
      user.workspace_id,
    ]);

    if (!invoice.rowCount) {
      await client.query("ROLLBACK");

      return {
        error: "Invoice not found or access denied.",
        message: null,
      };
    }

    const validation = await client.query<{
      deposit_valid: boolean;
      invoice_valid: boolean;
    }>(`
      SELECT
        (
          SELECT
            t.amount - COALESCE((
              SELECT SUM(a.amount)
              FROM active_payment_allocations a
              WHERE a.bank_transaction_id = t.id
                AND a.workspace_id = $1
            ), 0) >= $4::numeric

          FROM bank_transactions t
          WHERE t.id = $2
            AND t.workspace_id = $1
        ) AS deposit_valid,

        (
          SELECT
            i.amount - COALESCE((
              SELECT SUM(a.amount)
              FROM active_payment_allocations a
              WHERE a.invoice_id = i.id
                AND a.workspace_id = $1
            ), 0) >= $4::numeric

          FROM invoices i
          WHERE i.id = $3
            AND i.workspace_id = $1
        ) AS invoice_valid
    `, [
      user.workspace_id,
      data.transaction_id,
      data.invoice_id,
      data.amount,
    ]);

    const result = validation.rows[0];

    if (!result.deposit_valid) {
      await client.query("ROLLBACK");

      return {
        error: "Amount exceeds available deposit funds.",
        message: null,
      };
    }

    if (!result.invoice_valid) {
      await client.query("ROLLBACK");

      return {
        error: "Amount exceeds the outstanding invoice balance.",
        message: null,
      };
    }

    await client.query(`
      INSERT INTO payment_allocations (
        workspace_id,
        bank_transaction_id,
        invoice_id,
        amount,
        allocated_by,
        note
      )
      VALUES ($1, $2, $3, $4::numeric, $5, $6)
    `, [
      user.workspace_id,
      data.transaction_id,
      data.invoice_id,
      data.amount,
      user.id,
      data.note,
    ]);

    await client.query("COMMIT");

  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});

    console.error("Payment allocation failed:", error);

    return {
      error: "Unable to allocate payment.",
      message: null,
    };

  } finally {
    client.release();
  }

  revalidatePath("/dashboard/reconciliation");
  revalidatePath("/dashboard/invoices");
  revalidatePath("/dashboard/banking");
  revalidatePath("/dashboard");

  return {
    error: null,
    message: "Payment allocated successfully.",
  };
}
