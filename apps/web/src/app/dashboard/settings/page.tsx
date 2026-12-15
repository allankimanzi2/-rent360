import { Suspense } from "react";
import Link from "next/link";
import { requireOwner } from "@/lib/auth/session";
import SettingsWorkspace from "@/components/dashboard/SettingsWorkspace";
async function Content() {
  const user = await requireOwner();
  return <SettingsWorkspace name={user.name} workspace={user.workspace_name ?? ""} email={user.email}/>;
}
export default function Page() {
  return <main><div className="mb-8"><p className="text-xs uppercase tracking-[0.2em] text-gray-500">Workspace / Settings</p><h1 className="mt-4 font-serif text-5xl md:text-6xl">Make it yours.</h1><p className="mt-3 text-sm text-gray-600">Personalize your business identity and owner profile.</p></div><Suspense fallback={<p>Loading settings...</p>}><Content/></Suspense>
  <Link
  href="/dashboard/settings/security"
  className="mt-8 flex items-center justify-between gap-4 rounded-2xl bg-[#101c18] p-6 text-[#c9edb4] transition-colors hover:bg-[#192a23]"
>
  <div>
    <p className="text-xs uppercase tracking-widest opacity-70">
      Account protection
    </p>

    <h2 className="mt-2 font-serif text-2xl">
      Security Centre
    </h2>

    <p className="mt-2 text-xs opacity-70">
      Manage passwords and active sessions.
    </p>
  </div>

  <span className="text-2xl">↗</span>
</Link>
<Link
  href="/dashboard/settings/team"
  className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-black/10 bg-white p-6 transition-colors hover:bg-[#e5eddf]"
>
  <div>
    <p className="text-xs uppercase tracking-widest text-gray-500">
      People and permissions
    </p>

    <h2 className="mt-2 font-serif text-3xl">
      Team Management
    </h2>

    <p className="mt-2 text-sm text-gray-600">
      Create agent accounts and manage workspace access.
    </p>
  </div>

  <span className="text-2xl text-[#36513e]">↗</span>
</Link>
  </main>;
}
