"use client";
import { useActionState } from "react";
import { Building2, User, ShieldCheck } from "lucide-react";
import { saveSettings } from "@/app/actions/settings";
const field = "mt-2 w-full rounded-xl border border-black/10 bg-[#fafaf7] px-4 py-3 text-sm";
export default function SettingsWorkspace({name, workspace, email}: {name:string; workspace:string; email:string}) {
  const [state, action, pending] = useActionState(saveSettings, {error:null,message:null});
  return <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
    <form action={action} className="space-y-6 rounded-3xl bg-white p-7">
      <Building2 className="text-[#587866]" size={32}/>
      <h2 className="font-serif text-3xl">Business identity</h2>
      <label className="block text-sm">Workspace name<input name="workspace" defaultValue={workspace} minLength={2} maxLength={120} required className={field}/></label>
      <div className="border-t border-black/10 pt-6"><User className="text-[#587866]"/><h2 className="mt-3 font-serif text-3xl">Owner profile</h2></div>
      <label className="block text-sm">Display name<input name="name" defaultValue={name} minLength={2} maxLength={120} required className={field}/></label>
      <label className="block text-sm">Sign-in email<input value={email} readOnly className={field}/></label>
      <p className="text-xs text-gray-500">Email and credentials are not changed by this form.</p>
      <button disabled={pending} className="rounded-full bg-[#101c18] px-6 py-3 text-sm font-semibold text-[#c9edb4] disabled:opacity-50">{pending?"Saving...":"Save business profile"}</button>
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {state.message && <p role="status" className="text-sm text-[#36513e]">{state.message}</p>}
    </form>
    <aside className="h-fit space-y-5 rounded-3xl bg-[#101c18] p-7 text-white">
      <ShieldCheck size={32} className="text-[#c9edb4]"/><h2 className="font-serif text-3xl">Business preferences</h2>
      {[ ["Currency","KES"], ["Timezone","Africa/Nairobi"], ["Invoice due date","5th of each month"], ["Billing mode","Manual monthly generation"], ["Access","Owner"] ].map(([label,value])=><div key={label} className="border-t border-white/15 pt-4"><p className="text-xs text-white/60">{label}</p><p className="mt-2 text-[#c9edb4]">{value}</p></div>)}
      <p className="text-xs text-white/60">These are current application defaults, not editable preferences. Changing billing rules and access requires a separate implementation.</p>
    </aside>
  </div>;
}
