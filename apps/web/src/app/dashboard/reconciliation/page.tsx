import { Suspense } from "react";

import ReconciliationWorkspace
  from "@/components/dashboard/ReconciliationWorkspace";

import {
  getReconciliation,
} from "@/lib/services/reconciliation";

async function ReconciliationContent() {
  const data = await getReconciliation();

  return <ReconciliationWorkspace {...data} />;
}

export default function ReconciliationPage() {
  return (
    <main>

      <div className="mb-8">

        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          Financial management / Reconciliation
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Every payment accounted for.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Connect bank deposits to rental invoices
          and understand your outstanding balances.
        </p>

      </div>

      <Suspense
        fallback={
          <div className="animate-pulse rounded-2xl bg-white p-10">
            Loading reconciliation workspace...
          </div>
        }
      >
        <ReconciliationContent />
      </Suspense>

    </main>
  );
}
