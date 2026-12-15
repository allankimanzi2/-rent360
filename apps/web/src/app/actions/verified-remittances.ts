"use server";
import { requireOwner } from "@/lib/auth/session";
import { getPool } from "@/lib/db";
import { revalidatePath } from "next/cache";
export type Result = { message: string; ok: boolean };
const validId = (v:string) => /^[1-9][0-9]{0,18}$/.test(v) && BigInt(v)<=BigInt("9223372036854775807");
const fail = (message:string):Result => ({message,ok:false});
function refresh(){ revalidatePath("/dashboard","layout"); revalidatePath("/agent/operations"); }
export async function verifyRemittance(_:Result, form:FormData):Promise<Result>{
 const user=await requireOwner();
 const r=String(form.get("remittance_id")??""), b=String(form.get("bank_id")??"");
 if(!validId(r)||!validId(b)) return fail("Choose a declaration and bank deposit.");
 const c=await getPool().connect();
 try{
  await c.query("BEGIN");
  const bank=await c.query("SELECT id FROM bank_transactions WHERE workspace_id=$1 AND id=$2 AND amount>0 FOR UPDATE",[user.workspace_id,b]);
  if(!bank.rowCount) throw new Error("Invalid deposit");
  const rem=await c.query("SELECT id FROM agent_remittances WHERE workspace_id=$1 AND id=$2 AND status='reviewed' FOR UPDATE",[user.workspace_id,r]);
  if(!rem.rowCount) throw new Error("Invalid declaration");
  const inserted=await c.query(`INSERT INTO remittance_verifications(workspace_id,remittance_id,bank_transaction_id,verified_by)
  SELECT r.workspace_id,r.id,b.id,$4 FROM agent_remittances r JOIN bank_transactions b ON b.workspace_id=r.workspace_id AND b.id=$3
  WHERE r.workspace_id=$1 AND r.id=$2 AND r.amount=b.amount AND b.amount>0 AND r.deposit_date=b.posted_date
  AND NOT EXISTS (SELECT 1 FROM active_payment_allocations a WHERE a.workspace_id=b.workspace_id AND a.bank_transaction_id=b.id)
  ON CONFLICT DO NOTHING`,[user.workspace_id,r,b,user.id]);
  if(!inserted.rowCount) throw new Error("Not eligible");
  await c.query("COMMIT");
 }catch{await c.query("ROLLBACK").catch(()=>{});return fail("Verification refused. Require reviewed declaration, exact amount and date, unused deposit and no existing verification.");}finally{c.release();}
 refresh();return {ok:true,message:"Deposit verified. No invoice balances changed."};
}
export async function allocateBulk(_:Result,form:FormData):Promise<Result>{
 const user=await requireOwner();
 const r=String(form.get("remittance_id")??"");
 const raw=String(form.get("lines")??"");
 if(!validId(r)||raw.length>6000) return fail("Invalid submission.");
 const lines=raw.trim().split(/\r?\n/).map(s=>s.trim().split(/\s*,\s*/));
 if(lines.length>50||lines.some(l=>l.length!==2||!validId(l[0])||!/^\d{1,12}(\.\d{1,2})?$/.test(l[1])||Number(l[1])<=0)||new Set(lines.map(l=>l[0])).size!==lines.length) return fail("Enter 1–50 distinct invoice IDs and positive amounts, one pair per line.");
 lines.sort((a,b)=>BigInt(a[0])<BigInt(b[0])?-1:1);
 const c=await getPool().connect();
 try{
  await c.query("BEGIN");
  const v=await c.query<{bank_transaction_id:string;agent_id:string}>(`SELECT v.bank_transaction_id::text,r.agent_id::text FROM remittance_verifications v JOIN agent_remittances r ON r.id=v.remittance_id AND r.workspace_id=v.workspace_id WHERE v.workspace_id=$1 AND v.remittance_id=$2`,[user.workspace_id,r]);
  if(!v.rowCount) throw new Error("Not verified");
  const {bank_transaction_id:b,agent_id:a}=v.rows[0];
  const bank=await c.query("SELECT id FROM bank_transactions WHERE workspace_id=$1 AND id=$2 AND amount>0 FOR UPDATE",[user.workspace_id,b]);
  if(!bank.rowCount) throw new Error("Invalid deposit");
  for(const [i,amount] of lines){
   const invoice=await c.query(`SELECT i.id FROM invoices i JOIN leases l ON l.id=i.lease_id AND l.workspace_id=i.workspace_id JOIN units u ON u.id=l.unit_id AND u.workspace_id=l.workspace_id WHERE i.workspace_id=$1 AND i.id=$2 AND u.agent_id=$3 AND NOT u.archived FOR UPDATE OF i,u`,[user.workspace_id,i,a]);
   if(!invoice.rowCount) throw new Error("Invalid invoice");
   const inserted=await c.query(`INSERT INTO payment_allocations(workspace_id,bank_transaction_id,invoice_id,amount,allocated_by,note)
    SELECT $1,b.id,i.id,$4::numeric,$5,'Bulk remittance ' || $6::text FROM bank_transactions b JOIN invoices i ON i.workspace_id=b.workspace_id AND i.id=$3
    WHERE b.workspace_id=$1 AND b.id=$2
    AND $4::numeric <= b.amount-COALESCE((SELECT SUM(x.amount) FROM active_payment_allocations x WHERE x.workspace_id=$1 AND x.bank_transaction_id=b.id),0)
    AND $4::numeric <= i.amount-COALESCE((SELECT SUM(x.amount) FROM active_payment_allocations x WHERE x.workspace_id=$1 AND x.invoice_id=i.id),0)`,[user.workspace_id,b,i,amount,user.id,r]);
   if(!inserted.rowCount) throw new Error("Insufficient balance");
  }
  await c.query("COMMIT");
 }catch{await c.query("ROLLBACK").catch(()=>{});return fail("Entire batch rejected: check assignment, verification and available deposit/invoice balances.");}finally{c.release();}
 refresh();return {ok:true,message:"All allocations committed."};
}
