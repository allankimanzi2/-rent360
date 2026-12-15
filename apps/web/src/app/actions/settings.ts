"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

export interface SettingsState { error: string | null; message: string | null }
export async function saveSettings(previous: SettingsState, form: FormData): Promise<SettingsState> {
  void previous;
  const user = await requireOwner();
  const parsed = z.object({
    workspace: z.string().trim().min(2).max(120),
    name: z.string().trim().min(2).max(120),
  }).safeParse({workspace: form.get("workspace"), name: form.get("name")});
  if (!parsed.success) return {error: "Enter names between 2 and 120 characters.", message: null};
  try {
    const result = await getPool().query(`
      WITH owner_update AS (
        UPDATE app_users SET name = $3, updated_at = now()
        WHERE id = $1 AND workspace_id = $2 AND role = 'owner' AND active
        RETURNING workspace_id
      )
      UPDATE workspaces SET name = $4
      WHERE id = $2 AND active AND EXISTS (SELECT 1 FROM owner_update WHERE workspace_id = $2)
      RETURNING id
    `, [user.id, user.workspace_id, parsed.data.name, parsed.data.workspace]);
    if (!result.rowCount) return {error: "Workspace unavailable.", message: null};
  } catch (error) {
    console.error("Settings update failed", error);
    return {error: "Unable to save settings.", message: null};
  }
  revalidatePath("/dashboard", "layout");
  return {error: null, message: "Business profile saved."};
}
