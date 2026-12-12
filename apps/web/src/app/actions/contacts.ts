"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

import type {
  ContactKind,
} from "@/lib/services/contacts";

export interface ContactFormState {
  error: string | null;
}

const contactSchema = z.object({
  name: z.string().trim().min(2).max(150),

  email: z.union([
    z.literal(""),
    z.string().trim().email().max(254),
  ]),

  phone: z.union([
    z.literal(""),
    z.string()
      .trim()
      .min(7)
      .max(30)
      .regex(/^\+?[0-9 ()-]+$/)
      .refine(value => {
        const digits = value.replace(/\D/g, "");
        return digits.length >= 7 && digits.length <= 15;
      }),
  ]),
});

function validId(id: string) {
  return /^[1-9][0-9]{0,18}$/.test(id)
    && BigInt(id) <= BigInt("9223372036854775807");
}

function refreshContacts(kind: ContactKind) {
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/${kind}`);
  revalidatePath("/dashboard/units", "layout");
  revalidatePath("/dashboard/properties", "layout");
}

export async function saveContact(
  kind: ContactKind,
  id: string | null,
  previousState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  void previousState;

  const user = await requireOwner();

  if (kind !== "agents" && kind !== "tenants") {
    return { error: "Invalid contact type." };
  }

  if (id !== null && !validId(id)) {
    return { error: "Invalid contact record." };
  }

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return {
      error: "Please check the name, email and phone number.",
    };
  }

  const { name, email, phone } = parsed.data;

  // Table names come exclusively from this fixed allowlist.
  const table = kind === "agents" ? "agents" : "tenants";

  try {
    if (id === null) {
      await getPool().query(`
        INSERT INTO ${table} (
          workspace_id,
          name,
          email,
          phone
        )
        VALUES ($1, $2, $3, $4)
      `, [
        user.workspace_id,
        name,
        email.toLowerCase() || null,
        phone || null,
      ]);
    } else {
      const result = await getPool().query(`
        UPDATE ${table}
        SET
          name = $3,
          email = $4,
          phone = $5
        WHERE id = $1
          AND workspace_id = $2
      `, [
        id,
        user.workspace_id,
        name,
        email.toLowerCase() || null,
        phone || null,
      ]);

      if (!result.rowCount) {
        return {
          error: "Contact not found or access denied.",
        };
      }
    }
  } catch (error) {
    console.error("Contact operation failed:", error);

    return {
      error: "Unable to save the record. Please try again.",
    };
  }

  refreshContacts(kind);

  redirect(`/dashboard/${kind}`);
}
