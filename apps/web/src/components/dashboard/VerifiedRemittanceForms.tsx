"use client";
import {useActionState} from "react";
import {verifyRemittance,allocateBulk} from "@/app/actions/verified-remittances";
type Option={id:string;label:string};
export default function VerifiedRemittanceForms({declarations,deposits,verified}:{declarations:Option[];deposits:Option[];verified:Option[]}){
 const [v,va,vp]=useActionState(verifyRemittance,{message:"",ok:false});
 const [b,ba,bp]=useActionState(allocateBulk,{message:"",ok:false});
 const field="block w-full rounded-xl border border-black/10 p-3 text-sm";
 const button="rounded-full bg-[#101c18] px-5 py-3 text-[#c9edb4] disabled:opacity-40";
 return <div className="grid gap-6 xl:grid-cols-2">
 <form action={va} className="space-y-4 rounded-3xl bg-white p-6"><h2 className="font-serif text-3xl">Verify deposit</h2><p className="text-sm">Compare bank reference and evidence before confirming. Amount and posting date must match exactly.</p><label className="block">Reviewed declaration<select required name="remittance_id" className={field}><option value="">Choose</option>{declarations.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}</select></label><label className="block">Bank deposit<select required name="bank_id" className={field}><option value="">Choose</option>{deposits.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}</select></label><button disabled={vp} className={button}>Verify deposit</button><p role="status">{v.message}</p></form>
 <form action={ba} className="space-y-4 rounded-3xl bg-white p-6"><h2 className="font-serif text-3xl">Allocate verified funds</h2><label className="block">Verified declaration<select required name="remittance_id" className={field}><option value="">Choose</option>{verified.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}</select></label><label className="block">Invoice ID, amount (one per line)<textarea required name="lines" rows={6} maxLength={6000} placeholder={"12,20000\n13,90000"} className={field}/></label><p className="text-sm">Use invoice IDs from the table below. All rows succeed or none are saved.</p><button disabled={bp} className={button}>Commit batch</button><p role="status">{b.message}</p></form></div>;
}
