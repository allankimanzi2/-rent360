import { Suspense } from "react";

import MaintenanceWorkspace
  from "@/components/dashboard/MaintenanceWorkspace";

import { getRepairs } from "@/lib/services/operations";
import { getUnits } from "@/lib/services/units";

async function Content() {
  const [repairs, units] = await Promise.all([
    getRepairs(),
    getUnits(),
  ]);

  return (
    <MaintenanceWorkspace
      repairs={repairs}
      units={units}
    />
  );
}

export default function Page() {
  return (
    <main>

      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          Property operations / Maintenance
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Care for every space.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Manage maintenance requests, repairs and property upkeep.
        </p>
      </div>

      <Suspense fallback={<p>Loading maintenance requests...</p>}>
        <Content />
      </Suspense>

    </main>
  );
}
