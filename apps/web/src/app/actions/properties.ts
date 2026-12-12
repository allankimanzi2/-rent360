"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface PropertyFormState {
  error: string | null;
}

const propertySchema = z.object({
  name: z.string().trim().min(2).max(150),
  location: z.string().trim().min(2).max(200),
  kind: z.enum(["plot", "apartment"]),
  ownership: z.enum(["whole", "selected_units"]),
});

function readProperty(formData: FormData) {
  return propertySchema.safeParse({
    name: formData.get("name"),
    location: formData.get("location"),
    kind: formData.get("kind"),
    ownership: formData.get("ownership"),
  });
}

function validId(id: string) {
  return /^[1-9][0-9]{0,18}$/.test(id)
    && BigInt(id) <= BigInt("9223372036854775807");
}

export async function createProperty(
  previousState: PropertyFormState,
  formData: FormData
): Promise<PropertyFormState> {
  void previousState;

  const user = await requireOwner();
  const parsed = readProperty(formData);

  if (!parsed.success) {
    return {
      error: "Please complete all property details correctly.",
    };
  }

  const { name, location, kind, ownership } = parsed.data;

  let id: string;

  try {
    const result = await getPool().query<{ id: string }>(`
      INSERT INTO properties (
        workspace_id,
        name,
        location,
        kind,
        ownership
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id::text AS id
    `, [
      user.workspace_id,
      name,
      location,
      kind,
      ownership,
    ]);

    id = result.rows[0].id;
  } catch (error) {
    console.error("Property creation failed:", error);

    return {
      error: "Unable to create the property. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/properties");

  redirect(`/dashboard/properties/${id}`);
}

export async function updateProperty(
  id: string,
  previousState: PropertyFormState,
  formData: FormData
): Promise<PropertyFormState> {
  void previousState;

  const user = await requireOwner();

  if (!validId(id)) {
    return { error: "Invalid property." };
  }

  const parsed = readProperty(formData);

  if (!parsed.success) {
    return {
      error: "Please complete all property details correctly.",
    };
  }

  const { name, location, kind, ownership } = parsed.data;

  try {
    const result = await getPool().query(`
      UPDATE properties
      SET
        name = $3,
        location = $4,
        kind = $5,
        ownership = $6
      WHERE id = $1
        AND workspace_id = $2
        AND NOT archived
    `, [
      id,
      user.workspace_id,
      name,
      location,
      kind,
      ownership,
    ]);

    if (!result.rowCount) {
      return {
        error: "Property not found or access denied.",
      };
    }
  } catch (error) {
    console.error("Property update failed:", error);

    return {
      error: "Unable to update this property.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/properties");
  revalidatePath(`/dashboard/properties/${id}`);

  redirect(`/dashboard/properties/${id}`);
}
