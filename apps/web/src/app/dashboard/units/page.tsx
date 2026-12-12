import { Suspense } from "react";
import { connection } from "next/server";

import { getUnits } from "@/lib/services/units";
import UnitDirectory from "@/components/dashboard/UnitDirectory";

async function UnitsContent() {
  await connection();

  const units = await getUnits();

  const occupied = units.filter(
    unit => unit.occupied
  ).length;

  return (
    <div className="space-y-8">

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total units", units.length],
          ["Active leases", occupied],
          ["Without active leases", units.length - occupied],
        ].map(([label, value]) => (
          <article
            key={label}
            className="rounded-2xl bg-white p-6"
          >
            <p className="text-xs text-gray-500">
              {label}
            </p>

            <p className="mt-4 text-3xl font-semibold">
              {value}
            </p>
          </article>
        ))}
      </section>

      <UnitDirectory units={units} />

    </div>
  );
}

export default function UnitsPage() {
  return (
    <main>

      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          Asset management / 02
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Every space.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Manage every rental unit in your portfolio.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="animate-pulse rounded-2xl bg-white p-10">
            Loading rental units...
          </div>
        }
      >
        <UnitsContent />
      </Suspense>

    </main>
  );
}
