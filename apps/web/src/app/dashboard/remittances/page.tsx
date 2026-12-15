import { Suspense } from "react";
import Link from "next/link";
import { requireOwner } from "@/lib/auth/session";
import { getPool } from "@/lib/db";
import { reviewRemittance } from "@/app/actions/agent-operations";
async function Content(){
 const owner=await requireOwner();
 const r=await getPool().query<{id:string;agent:string;reference:string;amount:string;deposit_date:string;note:string;status:string;review_note:string|null}>(`SELECT r.id::text,a.name AS agent,r.reference,r.amount::text,r.deposit_date::text,r.note,r.status,r.review_note FROM agent_remittances r JOIN agents a ON a.id=r.agent_id AND a.workspace_id=r.workspace_id WHERE r.workspace_id=$1 ORDER BY r.id DESC LIMIT 200`,[owner.workspace_id]);
 return <div className="space-y-4">{r.rows.map(v=><article key={v.id} className="rounded-3xl bg-white p-6 space-y-3"><h2 className="font-serif text-2xl">{v.agent} · KES {v.amount}</h2><p>{v.reference} · {v.deposit_date} · {v.status}</p><p className="whitespace-pre-wrap text-sm">{v.note}</p>{v.status==="submitted"?<form action={reviewRemittance} className="space-y-3"><input type="hidden" name="id" value={v.id}/><label className="block">Review note<textarea name="review_note" required maxLength={1000} className="block w-full rounded-xl border p-3"/></label><div className="flex gap-3"><button name="status" value="reviewed" className="rounded-full bg-[#101c18] px-5 py-3 text-[#c9edb4]">Mark reviewed</button><button name="status" value="rejected" className="rounded-full border px-5 py-3">Reject</button></div></form>:<p>{v.review_note}</p>}</article>)}{!r.rows.length&&<p>No declarations yet.</p>}</div>;
}
export default function Page(){return <main className="space-y-6"><h1 className="font-serif text-5xl">Agent remittances.</h1><p>Review declarations against your bank statement. Review does not confirm payment or allocate funds.</p><Link href="/dashboard/reconciliation" className="underline">Open payment reconciliation</Link><Suspense fallback={<p>Loading declarations…</p>}><Content/></Suspense>
<Link
  href="/dashboard/remittances/verify"
  className="mb-6 flex items-center justify-between gap-4 rounded-2xl bg-[#101c18] p-6 text-[#c9edb4] transition-colors hover:bg-[#192a23]"
>
  <div>
    <p className="text-xs uppercase tracking-widest opacity-70">
      Financial intelligence
    </p>

    <h2 className="mt-2 font-serif text-3xl">
      Verify and allocate.
    </h2>

    <p className="mt-2 text-sm opacity-70">
      Match agent remittances to bank deposits
      and distribute payments across rental invoices.
    </p>
  </div>

  <span className="text-2xl">↗</span>
</Link>
</main>}
