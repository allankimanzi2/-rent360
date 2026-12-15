"use client";
import { useActionState } from "react";
import { createAgentAccount, setAgentAccess } from "@/app/actions/team";
export interface TeamAgent { id:string; name:string; email:string|null; user_id:string|null; login_email:string|null; active:boolean|null }
export default function TeamWorkspace({agents}:{agents:TeamAgent[]}) {
 const [state,action,pending]=useActionState(createAgentAccount,{error:null,message:null});
 const field="w-full rounded-xl border border-black/10 bg-[#fafaf7] p-3 text-sm";
 return <div className="space-y-6">
 <form action={action} className="max-w-xl space-y-4 rounded-3xl bg-white p-7">
 <h2 className="font-serif text-3xl">Create agent access.</h2>
 <p className="text-sm text-gray-600">Demo accounts only. Use a unique test password; do not reuse real credentials.</p>
 <label className="block text-sm">Agent<select name="agent_id" required className={field}><option value="">Select agent</option>{agents.filter(a=>!a.user_id).map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
 <label className="block text-sm">Login email<input name="email" type="email" required maxLength={254} className={field}/></label>
 <label className="block text-sm">Test password<input name="password" type="password" autoComplete="new-password" required minLength={15} maxLength={128} className={field}/></label>
 <button disabled={pending || !agents.some(a=>!a.user_id)} className="rounded-full bg-[#101c18] px-6 py-3 text-[#c9edb4] disabled:opacity-40">{pending?"Creating…":"Create account"}</button>
 {state.error && <p role="alert" className="text-red-700">{state.error}</p>}{state.message && <p role="status" className="text-[#36513e]">{state.message}</p>}
 </form>
 <div className="grid gap-4 md:grid-cols-2">{agents.map(a=><article key={a.id} className="rounded-2xl bg-white p-6"><h3 className="font-serif text-2xl">{a.name}</h3><p className="mt-2 text-sm text-gray-600">{a.login_email ?? "No login account"}</p><p className="mt-2 text-sm">{a.user_id?(a.active?"Active":"Disabled"):"Contact only"}</p>{a.user_id && <form action={setAgentAccess} className="mt-4"><input type="hidden" name="id" value={a.user_id}/><input type="hidden" name="active" value={a.active?"false":"true"}/><button className="rounded-xl border px-4 py-2 text-sm">{a.active?"Disable access":"Enable access"}</button></form>}</article>)}</div>
 </div>;
}
