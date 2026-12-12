"use server";

import { randomBytes } from "node:crypto";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface LeaseFormState {
  error: string | null;
}

const validId = (id: string) =>
  /^[1-9][0-9]{0,18}$/.test(id) &&
  BigInt(id) <= BigInt("9223372036854775807");

const dateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(value => {
    const date = new Date(`${value}T00:00:00Z`);

    return !Number.isNaN(date.getTime())
      && date.toISOString().slice(0, 10) === value
      && value >= "1900-01-01";
  });

const leaseSchema = z.object({
  unit_id: z.string().refine(validId),

  tenant_id: z.string().refine(validId),

  start_date: dateSchema,

  end_date: z.union([
    z.literal(""),
    dateSchema,
  ]),

  monthly_rent: z.string()
    .trim()
    .regex(/^\d{1,12}(\.\d{1,2})?$/)
    .refine(value => Number(value) > 0),
}).refine(
  data =>
    !data.end_date ||
    data.end_date >= data.start_date,
  {
    message: "End date cannot precede the start date.",
    path: ["end_date"],
  }
);

export async function createLease(
  previousState: LeaseFormState,
  formData: FormData
): Promise<LeaseFormState> {
  void previousState;

  const user = await requireOwner();

  const parsed = leaseSchema.safeParse({
    unit_id: formData.get("unit_id"),
    tenant_id: formData.get("tenant_id"),
    start_date: formData.get("start_date"),
    end_date: formData.get("end_date"),
    monthly_rent: formData.get("monthly_rent"),
  });

  if (!parsed.success) {
    return {
      error: "Check the tenant, unit, dates and rental amount.",
    };
  }

  const lease = parsed.data;

  const reference =
    "R360-" +
    randomBytes(8).toString("hex").toUpperCase();

  try {
    const result = await getPool().query(`
      INSERT INTO leases (
        workspace_id,
        unit_id,
        tenant_id,
        payment_reference,
        start_date,
        end_date,
        monthly_rent
      )
      SELECT
        $1,
        u.id,
        t.id,
        $4,
        $5::date,
        $6::date,
        $7::numeric
      FROM units u

      JOIN properties p
        ON p.id = u.property_id
        AND p.workspace_id = $1

      JOIN tenants t
        ON t.id = $3
        AND t.workspace_id = $1

      WHERE u.id = $2
        AND u.workspace_id = $1
        AND NOT u.archived
        AND NOT p.archived

      RETURNING id
    `, [
      user.workspace_id,
      lease.unit_id,
      lease.tenant_id,
      reference,
      lease.start_date,
      lease.end_date || null,
      lease.monthly_rent,
    ]);

    if (!result.rowCount) {
      return {
        error: "Invalid tenant or rental unit selection.",
      };
    }
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23P01"
    ) {
      return {
        error:
          "This rental unit already has an overlapping lease. Choose different tenancy dates.",
      };
    }

    console.error("Lease creation failed:", error);

    return {
      error: "Unable to register the lease. Please try again.",
    };
  }

  revalidatePath("/dashboard", "layout");

  redirect("/dashboard/leases");
}
