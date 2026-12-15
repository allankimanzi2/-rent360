"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";

const route = "/dashboard/expenses/corrections";
export async function voidExpense(form: FormData): Promise<void> {
  const owner = await requireOwner();
  const id = String(form.get("expense_id") ?? "");
  const reason = String(form.get("reason") ?? "").trim();
  if (!/^[1-9][0-9]{0,18}$/.test(id) || BigInt(id) > BigInt("9223372036854775807") || reason.length < 10 || reason.length > 1000 || form.get("confirmed") !== "yes") redirect(`${route}?result=invalid`);
  const client = await getPool().connect();
  let result = "unavailable";
  try {
    await client.query("BEGIN");
    const found = await client.query<{bank_transaction_id:string|null}>(`SELECT bank_transaction_id::text FROM expenses WHERE workspace_id=$1 AND id=$2 AND voided_at IS NULL`,[owner.workspace_id,id]);
    const row = found.rows[0];
    if (row) {
      if (row.bank_transaction_id) {
        await client.query(`SELECT id FROM bank_transactions WHERE workspace_id=$1 AND id=$2 FOR UPDATE`,[owner.workspace_id,row.bank_transaction_id]);
      }
      const updated = await client.query(`UPDATE expenses SET voided_at=now(),voided_by=$3,void_reason=$4 WHERE workspace_id=$1 AND id=$2 AND voided_at IS NULL RETURNING id`,[owner.workspace_id,id,owner.id,reason]);
      if (updated.rowCount === 1) result = "success";
    }
    await client.query("COMMIT");
  } catch {
    await client.query("ROLLBACK").catch(()=>{});
    result = "failed";
    console.error("Expense correction transaction failed.");
  } finally { client.release(); }
  revalidatePath("/dashboard","layout");
  redirect(`${route}?result=${result}`);
}
