import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getPool } from "@/lib/db";
import { logout } from "@/app/actions/auth";
async function Content(){
 const user=await getSessionUser();
 if(!user || user.role!=="agent" || !user.workspace_id) redirect("/login");
 const result=await getPool().query<{id:string;code:string;property_name:string;bedrooms:number}>(`SELECT u.id::text,u.code,p.name AS property_name,u.bedrooms FROM app_users a JOIN units u ON u.agent_id=a.agent_id AND u.workspace_id=a.workspace_id JOIN properties p ON p.id=u.property_id AND p.workspace_id=u.workspace_id WHERE a.id=$1 AND a.workspace_id=$2 AND a.active AND a.role='agent' AND NOT u.archived AND NOT p.archived ORDER BY p.name,u.code`,[user.id,user.workspace_id]);
 return <main className="min-h-screen bg-[#f5f3ec] p-6 text-[#101c18] md:p-12"><header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#101c18] p-7 text-white"><div><p className="text-[#c9edb4]">rent360. / Agent workspace</p><h1 className="mt-3 font-serif text-4xl">Welcome, {user.name}.</h1><p className="mt-2 text-sm">{user.workspace_name}</p></div><form action={logout}><button className="rounded-full border border-white/30 px-5 py-3">Sign out</button></form></header>
 <Link
  href="/agent/operations"
  className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-white p-6 transition-colors hover:bg-[#e5eddf]"
>
  <div>
    <p className="text-xs uppercase tracking-widest text-gray-500">
      Operational workspace
    </p>

    <h2 className="mt-2 font-serif text-3xl">
      Manage your assignments.
    </h2>

    <p className="mt-2 text-sm text-gray-600">
      View tenants, declare deposits and report maintenance.
    </p>
  </div>

  <span className="text-2xl text-[#36513e]">↗</span>
</Link>
 <h2 className="my-7 font-serif text-3xl">Your assigned units ({result.rows.length})</h2><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{result.rows.map(u=><article key={u.id} className="rounded-2xl bg-white p-6"><p className="text-sm text-gray-500">{u.property_name}</p><h3 className="mt-2 font-serif text-3xl">{u.code}</h3><p className="mt-3 text-sm">{u.bedrooms} bedrooms</p></article>)}</div>{!result.rows.length && <p>No units assigned yet.</p>}<p className="mt-8 text-xs text-gray-500">Read-only demonstration access. Financial operations remain owner-only.</p></main>;
}
export default function Page(){return <Suspense fallback={<p>Loading agent workspace…</p>}><Content/></Suspense>}
