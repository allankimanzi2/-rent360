import { Suspense } from "react";

import LeaseDirectory from "@/components/dashboard/LeaseDirectory";
import { getLeases } from "@/lib/services/leases";

async function LeaseContent() {
  const leases = await getLeases();

  return <LeaseDirectory leases={leases} />;
}

export default function LeasesPage() {
  return (
    <main>

      <div className="mb-8">

        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          Tenancy management / Agreements
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Meaningful agreements.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Manage tenancy periods, contractual rent
          and rental payment references.
        </p>

      </div>

      <Suspense
        fallback={
          <div className="animate-pulse rounded-2xl bg-white p-8">
            Loading lease agreements...
          </div>
        }
      >
        <LeaseContent />
      </Suspense>

    </main>
  );
}
