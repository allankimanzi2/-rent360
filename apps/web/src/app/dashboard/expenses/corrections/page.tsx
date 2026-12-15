import { Suspense } from "react";
import Link from "next/link";
import { requireOwner } from "@/lib/auth/session";
import { getPool } from "@/lib/db";
import { voidExpense } from "@/app/actions/expense-corrections";

type Expense = {id:string;property_name:string;description:string;amount:string;incurred_date:string;external_id:string|null;voided_at:string|null;void_reason:string|null;voided_by:string|null};
const messages:Record<string,string>={success:"Expense voided. Any linked bank withdrawal is now available for matching again.",invalid:"Enter a valid reason and confirm the correction.",unavailable:"Expense unavailable or already voided.",failed:"Correction failed. No changes were committed."};
async function Content({searchParams}:{searchParams:Promise<{result?:string}>}) {
 const owner=await requireOwner();
 const {result}=await searchParams;
 const {rows}=await getPool().query<Expense>(`SELECT e.id::text,p.name AS property_name,e.description,e.amount::text,e.incurred_date::text,b.external_id,e.voided_at::text,e.void_reason,u.name AS voided_by FROM expenses e JOIN properties p ON p.id=e.property_id AND p.workspace_id=e.workspace_id LEFT JOIN bank_transactions b ON b.id=e.bank_transaction_id AND b.workspace_id=e.workspace_id LEFT JOIN app_users u ON u.id=e.voided_by AND u.workspace_id=e.workspace_id WHERE e.workspace_id=$1 ORDER BY e.id DESC LIMIT 200`,[owner.workspace_id]);
 return <div className="space-y-5">
 {result && Object.prototype.hasOwnProperty.call(messages,result) && <p role="status" className="rounded-xl bg-[#e5eddf] p-4 text-sm">{messages[result]}</p>}
 {rows.length===0 && <p className="rounded-2xl bg-white p-6">No expenses recorded yet.</p>}
 {rows.map(e=><article key={e.id} className="space-y-4 rounded-3xl bg-white p-6">
 <div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs text-gray-500">{e.property_name} / Expense #{e.id}</p><h2 className="mt-2 font-serif text-2xl">{e.description}</h2><p className="text-sm text-gray-500">{e.incurred_date} · {e.external_id ?? "Unmatched expense"}</p></div><div><p className="text-xl font-semibold">KES {e.amount}</p><p className="text-sm">{e.voided_at ? "Voided" : "Active"}</p></div></div>
 {e.voided_at ? <div className="rounded-xl bg-gray-100 p-4 text-sm"><p>{e.void_reason}</p><p className="mt-2 text-gray-500">Voided by {e.voided_by} · {e.voided_at}</p></div> : <form action={voidExpense} className="space-y-3 border-t border-black/10 pt-4"><input type="hidden" name="expense_id" value={e.id}/><label className="block text-sm">Reason for correction<textarea name="reason" required minLength={10} maxLength={1000} className="mt-2 block w-full rounded-xl border border-black/10 p-3" /></label><label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirmed" value="yes" required/> I understand this changes internal expense totals, not the bank withdrawal.</label><button className="rounded-full border border-red-200 px-5 py-3 text-sm font-medium text-red-700">Void expense</button></form>}
 </article>)}
 <p className="text-xs text-gray-500">Showing the latest 200 expense records, including voided records.</p>
 </div>;
}
export default function ExpenseCorrections({searchParams}:{searchParams:Promise<{result?:string}>}) {return <main className="space-y-7"><Link href="/dashboard/expenses" className="text-sm text-[#36513e]">Back to expenses</Link><section className="rounded-3xl bg-[#101c18] p-8 text-white"><p className="text-xs uppercase tracking-widest text-[#c9edb4]">Financial governance</p><h1 className="mt-4 font-serif text-4xl">Correct with confidence.</h1><p className="mt-3 text-sm text-white/70">Preserve original expense records and document every void.</p></section><Suspense fallback={<p>Loading expenses...</p>}><Content searchParams={searchParams}/></Suspense></main>}
