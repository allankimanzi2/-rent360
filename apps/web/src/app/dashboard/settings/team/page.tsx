import { Suspense } from "react";
import Link from "next/link";
import { requireOwner } from "@/lib/auth/session";
import { getPool } from "@/lib/db";
import TeamWorkspace, { type TeamAgent } from "@/components/dashboard/TeamWorkspace";
async function Content(){
 const owner=await requireOwner();
 const result=await getPool().query<TeamAgent>(`SELECT a.id::text,a.name,a.email,u.id::text AS user_id,u.email AS login_email,u.active FROM agents a LEFT JOIN app_users u ON u.agent_id=a.id AND u.workspace_id=a.workspace_id AND u.role='agent' WHERE a.workspace_id=$1 ORDER BY a.name,a.id`,[owner.workspace_id]);
 return <TeamWorkspace agents={result.rows}/>;
}
export default function Page(){return <main className="space-y-6"><Link href="/dashboard/settings" className="text-sm underline">Back to Settings</Link><h1 className="font-serif text-5xl">Build your team.</h1><p className="text-gray-600">Manage restricted agent access.</p><Suspense fallback={<p>Loading team…</p>}><Content/></Suspense></main>}
