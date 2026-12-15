"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import { getPool } from "@/lib/db";
export interface TeamState { error: string | null; message: string | null }
const schema = z.object({
  agent_id: z.string().refine(v => /^[1-9][0-9]{0,18}$/.test(v) && BigInt(v) <= BigInt("9223372036854775807")),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(15).max(128),
});
export async function createAgentAccount(previous: TeamState, form: FormData): Promise<TeamState> {
  void previous;
  const owner = await requireOwner();
  const parsed = schema.safeParse({agent_id: form.get("agent_id"), email: form.get("email"), password: form.get("password")});
  if (!parsed.success) return {error:"Check the agent, email and password (15–128 characters).",message:null};
  const d = parsed.data;
  try {
    const hash = await hashPassword(d.password);
    const result = await getPool().query(`INSERT INTO app_users (workspace_id, agent_id, name, email, password_hash, role)
      SELECT $1, a.id, a.name, $3, $4, 'agent' FROM agents a WHERE a.workspace_id=$1 AND a.id=$2 RETURNING id`, [owner.workspace_id,d.agent_id,d.email,hash]);
    if (!result.rowCount) return {error:"Agent not found.",message:null};
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") return {error:"Email or agent account already exists.",message:null};
    return {error:"Unable to create account.",message:null};
  }
  revalidatePath("/dashboard/settings/team");
  return {error:null,message:"Demonstration agent account created."};
}
export async function setAgentAccess(form: FormData) {
  const owner = await requireOwner();
  const id = schema.shape.agent_id.safeParse(form.get("id"));
  const active = form.get("active");
  if (!id.success || (active !== "true" && active !== "false")) return;
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const r=await client.query(`UPDATE app_users SET active=$3, updated_at=NOW() WHERE id=$1 AND workspace_id=$2 AND role='agent' RETURNING id`,[id.data,owner.workspace_id,active === "true"]);
    if(r.rowCount) await client.query("DELETE FROM app_sessions WHERE user_id=$1",[id.data]);
    await client.query("COMMIT");
  } catch(e) { await client.query("ROLLBACK").catch(()=>{}); throw e; } finally {client.release();}
  revalidatePath("/dashboard/settings/team");
}
