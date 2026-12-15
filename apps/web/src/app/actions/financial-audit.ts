"use server";
import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function reverseAllocation(form: FormData) {
  const owner = await requireOwner();
  const parsed = z.object({id:z.string().refine(v=>/^[1-9][0-9]{0,18}$/.test(v)&&BigInt(v)<=BigInt("9223372036854775807")),reason:z.string().trim().min(10).max(1000),confirm:z.literal("yes")}).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/dashboard/financial-audit?result=invalid");
  const client = await getPool().connect();
  let result = "not-saved";
  try {
    await client.query("BEGIN");
    const args = [owner.workspace_id, parsed.data.id];
    const a = await client.query<{bank_transaction_id:string;invoice_id:string}>(`SELECT bank_transaction_id::text,invoice_id::text FROM payment_allocations WHERE workspace_id=$1 AND id=$2 AND reversed_at IS NULL`,args);
    const row=a.rows[0];
    if(row){
      // Same lock order as the existing allocation action.
      await client.query(`SELECT id FROM bank_transactions WHERE workspace_id=$1 AND id=$2 FOR UPDATE`,[owner.workspace_id,row.bank_transaction_id]);
      await client.query(`SELECT id FROM invoices WHERE workspace_id=$1 AND id=$2 FOR UPDATE`,[owner.workspace_id,row.invoice_id]);
      const updated=await client.query(`UPDATE payment_allocations SET reversed_at=now(),reversed_by=$3,reversal_reason=$4 WHERE workspace_id=$1 AND id=$2 AND reversed_at IS NULL`,[...args,owner.id,parsed.data.reason]);
      if(updated.rowCount===1) result="reversed";
    }
    await client.query("COMMIT");
  } catch {
    await client.query("ROLLBACK").catch(()=>{});
    result="not-saved";
  } finally { client.release(); }
  revalidatePath("/dashboard","layout");
  revalidatePath("/agent/operations");
  redirect(`/dashboard/financial-audit?result=${result}`);
}
