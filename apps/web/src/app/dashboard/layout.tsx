import type { Metadata } from "next";
import { Suspense } from "react";
import type { ReactNode } from "react";
import WorkspaceShell from "@/components/dashboard/WorkspaceShell";

export const metadata: Metadata = {
  title: "Workspace | Rent360",
  description: "Rent360 property management workspace.",
  robots: {
    index: false,
    follow: false,
  },
};

function WorkspaceLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#101c18]">
      <div className="text-center">
        <h1 className="font-serif text-5xl text-[#c9edb4]">
          rent360.
        </h1>

        <div className="mx-auto mt-8 h-7 w-7 animate-spin rounded-full border-2 border-[#c9edb4]/20 border-t-[#c9edb4]" />

        <p className="mt-5 text-xs tracking-widest text-white/60">
          PREPARING YOUR WORKSPACE
        </p>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<WorkspaceLoading />}>
      <WorkspaceShell>
        {children}
      </WorkspaceShell>
    </Suspense>
  );
}