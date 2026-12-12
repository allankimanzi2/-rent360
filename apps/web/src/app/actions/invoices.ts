"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface InvoiceGenerationState {
  error: string | null;
  message: string | null;
  generated: number;
  existing: number;
  partial: number;
}

const monthSchema = z.string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
  .refine(value => value >= "1900-01");

const billingSchema = z.object({
  month: monthSchema,
});

export async function generateInvoices(
  previousState: InvoiceGenerationState,
  formData: FormData
): Promise<InvoiceGenerationState> {
  void previousState;

  const user = await requireOwner();

  const empty = {
    message: null,
    generated: 0,
    existing: 0,
    partial: 0,
  };

  const parsed = billingSchema.safeParse({
    month: formData.get("month"),
  });

  if (!parsed.success) {
    return {
      ...empty,
      error: "Please select a valid billing month.",
    };
  }

  const period = `${parsed.data.month}-01`;

  try {
    const result = await getPool().query<{
      allowed: boolean;
      generated: number;
      existing: number;
      partial: number;
    }>(`
      WITH billing AS (
        SELECT
          $2::date AS period,

          (
            $2::date
            + INTERVAL '1 month'
            - INTERVAL '1 day'
          )::date AS month_end,

          ($2::date + 4) AS due_date,

          $2::date <= DATE_TRUNC(
            'month',
            NOW() AT TIME ZONE 'Africa/Nairobi'
          )::date AS allowed
      ),

      overlapping AS (
        SELECT
          l.id,
          l.monthly_rent,

          (
            l.start_date <= b.period

            AND (
              l.end_date IS NULL
              OR l.end_date >= b.month_end
            )
          ) AS full_month

        FROM leases l

        JOIN units u
          ON u.id = l.unit_id
          AND u.workspace_id = l.workspace_id

        JOIN properties p
          ON p.id = u.property_id
          AND p.workspace_id = l.workspace_id

        JOIN tenants t
          ON t.id = l.tenant_id
          AND t.workspace_id = l.workspace_id

        CROSS JOIN billing b

        WHERE l.workspace_id = $1
          AND b.allowed
          AND l.monthly_rent > 0
          AND l.start_date <= b.month_end

          AND (
            l.end_date IS NULL
            OR l.end_date >= b.period
          )
      ),

      eligible AS (
        SELECT id, monthly_rent
        FROM overlapping
        WHERE full_month
      ),

      inserted AS (
        INSERT INTO invoices (
          workspace_id,
          lease_id,
          period,
          due_date,
          amount
        )

        SELECT
          $1,
          e.id,
          b.period,
          b.due_date,
          e.monthly_rent

        FROM eligible e
        CROSS JOIN billing b

        ON CONFLICT (lease_id, period)
        DO NOTHING

        RETURNING id
      )

      SELECT
        b.allowed,

        (
          SELECT COUNT(*)::int FROM inserted
        ) AS generated,

        (
          (SELECT COUNT(*) FROM eligible)
          -
          (SELECT COUNT(*) FROM inserted)
        )::int AS existing,

        (
          SELECT COUNT(*)::int
          FROM overlapping
          WHERE NOT full_month
        ) AS partial

      FROM billing b
    `, [
      user.workspace_id,
      period,
    ]);

    const summary = result.rows[0];

    if (!summary.allowed) {
      return {
        ...empty,
        error: "Future billing months are not supported yet.",
      };
    }

    revalidatePath("/dashboard/invoices");
    revalidatePath("/dashboard");

    return {
      error: null,
      message: "Monthly billing completed.",
      generated: summary.generated,
      existing: summary.existing,
      partial: summary.partial,
    };

  } catch (error) {
    console.error("Invoice generation failed:", error);

    return {
      ...empty,
      error: "Unable to generate invoices. Please try again.",
    };
  }
}
