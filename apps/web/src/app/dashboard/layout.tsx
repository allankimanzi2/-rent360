import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";

import WorkspaceShell from "@/components/dashboard/WorkspaceShell";
import { requireOwner } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Workspace | Rent360",
  description: "Private property management workspace.",
  robots: {
    index: false,
    follow: false,
  },
};

function WorkspaceLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#101c18]">
      <div className="text-center">
        <p className="font-serif text-5xl text-[#c9edb4]">
          rent360.
        </p>

        <div className="mx-auto mt-8 h-7 w-7 animate-spin rounded-full border-2 border-[#c9edb4]/20 border-t-[#c9edb4]" />

        <p className="mt-5 text-xs tracking-widest text-white/60">
          PREPARING YOUR WORKSPACE
        </p>
      </div>
    </div>
  );
}

async function ProtectedWorkspace({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireOwner();

  return (
    <WorkspaceShell user={user}>
      {children}
    </WorkspaceShell>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<WorkspaceLoading />}>
      <ProtectedWorkspace>
        {children}
      </ProtectedWorkspace>
    </Suspense>
  );
}