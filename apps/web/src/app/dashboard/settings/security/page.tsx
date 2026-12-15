import { Suspense } from "react";

import SecurityWorkspace
  from "@/components/dashboard/SecurityWorkspace";

import {
  getSecurityOverview,
} from "@/lib/services/security";

async function SecurityContent() {
  const overview = await getSecurityOverview();

  return <SecurityWorkspace {...overview} />;
}

export default function SecurityPage() {
  return (
    <main>

      <div className="mb-8">

        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          Settings / Account security
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Security by design.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Protect your account and manage access
          to your property portfolio.
        </p>

      </div>

      <Suspense
        fallback={
          <p>Loading account security...</p>
        }
      >
        <SecurityContent />
      </Suspense>

    </main>
  );
}
