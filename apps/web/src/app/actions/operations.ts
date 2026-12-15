"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface OperationState {
  error: string | null;
  message: string | null;
}

const id = z.string().refine(value =>
  /^[1-9][0-9]{0,18}$/.test(value) &&
  BigInt(value) <= BigInt("9223372036854775807")
);

const optionalId = z.union([
  z.literal(""),
  id,
]);

const money = z.string()
  .trim()
  .regex(/^\d{1,12}(\.\d{1,2})?$/);

const categories = z.enum([
  "plumbing",
  "electrical",
  "cleaning",
  "security",
  "painting",
  "structural",
  "utilities",
  "agent_commission",
  "insurance",
  "taxes",
  "other",
]);

const dateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(value => {
    const date = new Date(`${value}T00:00:00Z`);

    return !Number.isNaN(date.getTime())
      && date.toISOString().slice(0, 10) === value
      && value >= "1900-01-01";
  });

function fail(error: string): OperationState {
  return { error, message: null };
}

function refresh() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/maintenance");
  revalidatePath("/dashboard/expenses");
  revalidatePath("/dashboard/banking");
}

export async function createRepair(
  previous: OperationState,
  formData: FormData
): Promise<OperationState> {
  void previous;

  const user = await requireOwner();

  const parsed = z.object({
    unit_id: id,
    description: z.string().trim().min(5).max(2000),
    estimated_cost: z.union([
      z.literal(""),
      money,
    ]),
  }).safeParse({
    unit_id: formData.get("unit_id"),
    description: formData.get("description"),
    estimated_cost: formData.get("estimated_cost"),
  });

  if (!parsed.success) {
    return fail("Please check the repair details.");
  }

  const data = parsed.data;

  try {
    const result = await getPool().query(`
      INSERT INTO repairs (
        workspace_id,
        unit_id,
        description,
        estimated_cost
      )

      SELECT
        $1,
        u.id,
        $3,
        $4::numeric

      FROM units u

      JOIN properties p
        ON p.id = u.property_id
        AND p.workspace_id = u.workspace_id

      WHERE u.workspace_id = $1
        AND u.id = $2
        AND NOT u.archived
        AND NOT p.archived

      RETURNING id
    `, [
      user.workspace_id,
      data.unit_id,
      data.description,
      data.estimated_cost || null,
    ]);

    if (!result.rowCount) {
      return fail("Rental unit not found.");
    }
  } catch (error) {
    console.error("Repair creation failed:", error);
    return fail("Unable to register repair.");
  }

  refresh();

  return {
    error: null,
    message: "Repair request registered successfully.",
  };
}

export async function updateRepairStatus(
  previous: OperationState,
  formData: FormData
): Promise<OperationState> {
  void previous;

  const user = await requireOwner();

  const parsed = z.object({
    repair_id: id,
    status: z.enum([
      "approved",
      "in_progress",
      "completed",
      "cancelled",
    ]),
  }).safeParse({
    repair_id: formData.get("repair_id"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return fail("Invalid status update.");
  }

  const data = parsed.data;

  try {
    const result = await getPool().query(`
      UPDATE repairs

      SET status = $3

      WHERE id = $1
        AND workspace_id = $2

        AND (
          (status = 'reported'
            AND $3 IN ('approved', 'cancelled'))

          OR

          (status = 'approved'
            AND $3 IN ('in_progress', 'cancelled'))

          OR

          (status = 'in_progress'
            AND $3 = 'completed')
        )

      RETURNING id
    `, [
      data.repair_id,
      user.workspace_id,
      data.status,
    ]);

    if (!result.rowCount) {
      return fail("This status transition is not permitted.");
    }
  } catch (error) {
    console.error("Repair update failed:", error);
    return fail("Unable to update repair status.");
  }

  refresh();

  return {
    error: null,
    message: "Maintenance status updated.",
  };
}

export async function createExpense(
  previous: OperationState,
  formData: FormData
): Promise<OperationState> {
  void previous;

  const user = await requireOwner();

  const parsed = z.object({
    property_id: id,
    repair_id: optionalId,
    bank_transaction_id: optionalId,
    category: categories,
    description: z.string().trim().min(3).max(2000),
    incurred_date: dateSchema,
    amount: money.refine(value => Number(value) > 0),
  }).safeParse({
    property_id: formData.get("property_id"),
    repair_id: formData.get("repair_id"),
    bank_transaction_id: formData.get("bank_transaction_id"),
    category: formData.get("category"),
    description: formData.get("description"),
    incurred_date: formData.get("incurred_date"),
    amount: formData.get("amount"),
  });

  if (!parsed.success) {
    return fail("Please complete all expense details correctly.");
  }

  const data = parsed.data;

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    if (data.bank_transaction_id) {
      const debit = await client.query(`
        SELECT id

        FROM bank_transactions

        WHERE id = $1
          AND workspace_id = $2
          AND amount < 0
          AND ABS(amount) = $3::numeric

        FOR UPDATE
      `, [
        data.bank_transaction_id,
        user.workspace_id,
        data.amount,
      ]);

      if (!debit.rowCount) {
        await client.query("ROLLBACK");

        return fail(
          "Bank debit must belong to your workspace and exactly match the expense amount."
        );
      }

      const existing = await client.query(`
        SELECT id
        FROM active_expenses
        WHERE bank_transaction_id = $1
      `, [data.bank_transaction_id]);

      if (existing.rowCount) {
        await client.query("ROLLBACK");
        return fail("This bank debit has already been matched.");
      }
    }

    const result = await client.query(`
      INSERT INTO expenses (
        workspace_id,
        property_id,
        repair_id,
        category,
        description,
        incurred_date,
        amount,
        bank_transaction_id,
        recorded_by
      )

      SELECT
        $1,
        p.id,
        $3::bigint,
        $4,
        $5,
        $6::date,
        $7::numeric,
        $8::bigint,
        $9

      FROM properties p

      WHERE p.id = $2
        AND p.workspace_id = $1

        AND $6::date <=
          (NOW() AT TIME ZONE 'Africa/Nairobi')::date

        AND (
          $3::bigint IS NULL

          OR EXISTS (
            SELECT 1

            FROM repairs r

            JOIN units u
              ON u.id = r.unit_id
              AND u.workspace_id = r.workspace_id

            WHERE r.id = $3
              AND r.workspace_id = $1
              AND u.property_id = p.id
              AND r.status <> 'cancelled'
          )
        )

      RETURNING id
    `, [
      user.workspace_id,
      data.property_id,
      data.repair_id || null,
      data.category,
      data.description,
      data.incurred_date,
      data.amount,
      data.bank_transaction_id || null,
      user.id,
    ]);

    if (!result.rowCount) {
      await client.query("ROLLBACK");

      return fail(
        "Invalid property, repair association or expense date."
      );
    }

    await client.query("COMMIT");

  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});

    console.error("Expense creation failed:", error);

    return fail(
      "Unable to save expense. Check for duplicate bank matching."
    );
  } finally {
    client.release();
  }

  refresh();

  return {
    error: null,
    message: "Expense recorded successfully.",
  };
}
