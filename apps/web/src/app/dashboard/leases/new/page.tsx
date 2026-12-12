import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import LeaseForm from "@/components/dashboard/LeaseForm";
import { getUnits } from "@/lib/services/units";
import { getContacts } from "@/lib/services/contacts";

async function NewLeaseContent() {
  const [units, tenants] = await Promise.all([
    getUnits(),
    getContacts("tenants"),
  ]);

  return (
    <main className="space-y-7">

      <Link
        href="/dashboard/leases"
        className="inline-flex items-center gap-2 text-sm text-gray-600"
      >
        <ArrowLeft size={17} />
        Back to leases
      </Link>

      <div>
        <p className="text-xs uppercase tracking-widest text-gray-500">
          Tenancy management / New agreement
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          A place to belong.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Establish a rental agreement between a tenant
          and a registered rental unit.
        </p>
      </div>

      {units.length === 0 || tenants.length === 0 ? (
        <div className="space-y-4 rounded-2xl bg-white p-8">

          <p>
            Register at least one tenant and rental unit
            before creating a lease.
          </p>

          <div className="flex flex-wrap gap-5 text-sm">

            <Link
              href="/dashboard/tenants/new"
              className="text-[#36513e] underline"
            >
              Register tenant
            </Link>

            <Link
              href="/dashboard/units/new"
              className="text-[#36513e] underline"
            >
              Register rental unit
            </Link>

          </div>
        </div>
      ) : (
        <LeaseForm
          units={units}
          tenants={tenants}
        />
      )}

    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p>Preparing lease form...</p>}>
      <NewLeaseContent />
    </Suspense>
  );
}
