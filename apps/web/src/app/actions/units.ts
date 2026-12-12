"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

const validId = (id: string) =>
  /^[1-9][0-9]{0,18}$/.test(id) &&
  BigInt(id) <= BigInt("9223372036854775807");

const idSchema = z.string().refine(validId);

const unitSchema = z.object({
  property_id: idSchema,

  code: z.string()
    .trim()
    .toUpperCase()
    .min(2)
    .max(50)
    .regex(/^[A-Z0-9_-]+$/),

  bedrooms: z.string()
    .regex(/^(0|[1-9][0-9]?)$/)
    .transform(Number)
    .pipe(z.number().int().min(0).max(20)),

  monthly_rent: z.string()
    .trim()
    .regex(/^\d{1,12}(\.\d{1,2})?$/),

  agent_id: z.union([
    z.literal(""),
    idSchema,
  ]),
});

export interface UnitFormState {
  error: string | null;
}

function readUnit(formData: FormData) {
  return unitSchema.safeParse({
    property_id: formData.get("property_id"),
    code: formData.get("code"),
    bedrooms: formData.get("bedrooms"),
    monthly_rent: formData.get("monthly_rent"),
    agent_id: formData.get("agent_id"),
  });
}

function refreshPortfolio(propertyId: string) {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/units");
  revalidatePath("/dashboard/properties");
  revalidatePath(`/dashboard/properties/${propertyId}`);
}

function databaseError(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  ) {
    return "This unit code is already registered.";
  }

  console.error("Rental unit operation failed:", error);

  return "Unable to save the rental unit. Please try again.";
}

export async function createUnit(
  previousState: UnitFormState,
  formData: FormData
): Promise<UnitFormState> {
  void previousState;

  const user = await requireOwner();
  const parsed = readUnit(formData);

  if (!parsed.success) {
    return {
      error: "Please enter valid rental unit details.",
    };
  }

  const unit = parsed.data;

  try {
    const result = await getPool().query(`
      INSERT INTO units (
        workspace_id,
        property_id,
        agent_id,
        code,
        bedrooms,
        monthly_rent
      )
      SELECT $1, p.id, $3::bigint, $4, $5, $6
      FROM properties p
      WHERE p.id = $2
        AND p.workspace_id = $1
        AND NOT p.archived
        AND (
          $3::bigint IS NULL
          OR EXISTS (
            SELECT 1
            FROM agents a
            WHERE a.id = $3
              AND a.workspace_id = $1
          )
        )
      RETURNING id
    `, [
      user.workspace_id,
      unit.property_id,
      unit.agent_id || null,
      unit.code,
      unit.bedrooms,
      unit.monthly_rent,
    ]);

    if (!result.rowCount) {
      return {
        error: "Invalid property or agent assignment.",
      };
    }
  } catch (error) {
    return { error: databaseError(error) };
  }

  refreshPortfolio(unit.property_id);

  redirect(`/dashboard/properties/${unit.property_id}`);
}

export async function updateUnit(
  id: string,
  previousState: UnitFormState,
  formData: FormData
): Promise<UnitFormState> {
  void previousState;

  const user = await requireOwner();

  if (!validId(id)) {
    return { error: "Invalid rental unit." };
  }

  const parsed = readUnit(formData);

  if (!parsed.success) {
    return {
      error: "Please enter valid rental unit details.",
    };
  }

  const unit = parsed.data;

  try {
    const result = await getPool().query(`
      UPDATE units u
      SET
        code = $4,
        bedrooms = $5,
        monthly_rent = $6,
        agent_id = $7::bigint
      FROM properties p
      WHERE u.id = $1
        AND u.workspace_id = $2
        AND u.property_id = $3
        AND NOT u.archived
        AND p.id = u.property_id
        AND p.workspace_id = $2
        AND NOT p.archived
        AND (
          $7::bigint IS NULL
          OR EXISTS (
            SELECT 1
            FROM agents a
            WHERE a.id = $7
              AND a.workspace_id = $2
          )
        )
    `, [
      id,
      user.workspace_id,
      unit.property_id,
      unit.code,
      unit.bedrooms,
      unit.monthly_rent,
      unit.agent_id || null,
    ]);

    if (!result.rowCount) {
      return {
        error: "Unit not found or invalid assignment.",
      };
    }
  } catch (error) {
    return { error: databaseError(error) };
  }

  refreshPortfolio(unit.property_id);

  revalidatePath(`/dashboard/units/${id}/edit`);

  redirect(`/dashboard/properties/${unit.property_id}`);
}
