"use server";
import { getPool } from "@/lib/db";
import { getSessionUser, requireOwner } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
const idSchema=z.string().refine(v=>/^[1-9][0-9]{0,18}$/.test(v)&&BigInt(v)<=BigInt("9223372036854775807"));
const schema=z.object({reference:z.string().trim().min(1).max(150), deposit_date:z.iso.date(),amount:z.string().regex(/^\d{1,12}(\.\d{1,2})?$/).refine(v=>Number(v)>0),note:z.string().trim().max(1000)});
export async function submitRemittance(form:FormData){
 const user=await getSessionUser(); if(!user||user.role!=="agent"||!user.workspace_id) redirect("/login");
 const d=schema.safeParse(Object.fromEntries(form)); if(!d.success) redirect("/agent/operations?result=invalid");
 const v=d.data;
 const r=await getPool().query(`INSERT INTO agent_remittances(workspace_id,agent_id,reference,deposit_date,amount,note)
 SELECT a.workspace_id,a.agent_id,$3,$4::date,$5::numeric,$6 FROM app_users a JOIN workspaces w ON w.id=a.workspace_id AND w.active WHERE a.id=$1 AND a.workspace_id=$2 AND a.active AND a.role='agent' AND a.agent_id IS NOT NULL AND $4::date <= (now() AT TIME ZONE 'Africa/Nairobi')::date ON CONFLICT(workspace_id,agent_id,reference) DO NOTHING RETURNING id`,[user.id,user.workspace_id,v.reference,v.deposit_date,v.amount,v.note]);
 revalidatePath("/agent/operations"); revalidatePath("/dashboard/remittances"); redirect(`/agent/operations?result=${r.rowCount?'saved':'not-saved'}`);
}
export async function reportAgentRepair(form:FormData){
 const user=await getSessionUser(); if(!user||user.role!=="agent"||!user.workspace_id) redirect("/login");
 const id=idSchema.safeParse(form.get("unit_id")); const description=z.string().trim().min(5).max(2000).safeParse(form.get("description")); if(!id.success||!description.success) redirect("/agent/operations?result=invalid");
 const r=await getPool().query(`INSERT INTO repairs(workspace_id,unit_id,description) SELECT u.workspace_id,u.id,$4 FROM app_users a JOIN workspaces w ON w.id=a.workspace_id AND w.active JOIN units u ON u.workspace_id=a.workspace_id AND u.agent_id=a.agent_id JOIN properties p ON p.id=u.property_id AND p.workspace_id=u.workspace_id WHERE a.id=$1 AND a.workspace_id=$2 AND a.active AND a.role='agent' AND u.id=$3 AND NOT u.archived AND NOT p.archived RETURNING id`,[user.id,user.workspace_id,id.data,description.data]);
 revalidatePath("/dashboard/maintenance"); redirect(`/agent/operations?result=${r.rowCount?'saved':'not-saved'}`);
}
export async function reviewRemittance(form:FormData){
 const owner=await requireOwner(); const id=idSchema.safeParse(form.get("id")); const status=z.enum(["reviewed","rejected"]).safeParse(form.get("status")); const note=z.string().trim().min(1).max(1000).safeParse(form.get("review_note")); if(!id.success||!status.success||!note.success) return;
 await getPool().query(`UPDATE agent_remittances SET status=$3,review_note=$4,reviewed_at=now() WHERE id=$1 AND workspace_id=$2 AND status='submitted'`,[id.data,owner.workspace_id,status.data,note.data]); revalidatePath("/dashboard/remittances"); revalidatePath("/agent/operations");
}
