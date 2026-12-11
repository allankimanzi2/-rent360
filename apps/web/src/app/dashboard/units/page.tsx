import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getUnits } from "@/lib/services/units";

async function UnitsContent() {
  await connection();

  const units = await getUnits();

  const occupied = units.filter(u => u.occupied).length;

  const money = (value: string) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
    }).format(Number(value));

  return (
    <div className="space-y-6">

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
            <p className="text-xs text-gray-500">{label}</p>
            <p className="mt-4 text-3xl font-semibold">
              {value}
            </p>
          </article>
        ))}
      </section>

      <section className="rounded-2xl bg-white p-6">
        <h2 className="font-serif text-3xl">
          Unit directory
        </h2>

        <p className="mt-2 text-xs text-gray-500">
          All active units across your portfolio.
        </p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs text-gray-500">
                <th className="py-4 pr-4">Unit</th>
                <th className="py-4 pr-4">Development</th>
                <th className="py-4 pr-4">Type</th>
                <th className="py-4 pr-4">Monthly rent</th>
                <th className="py-4 pr-4">Agent</th>
                <th className="py-4">Lease status</th>
              </tr>
            </thead>

            <tbody>
              {units.map(unit => (
                <tr
                  key={unit.id}
                  className="border-b border-gray-100 transition-colors hover:bg-[#f5f3ec]"
                >
                  <td className="py-5 pr-4 font-semibold">
                    {unit.code}
                  </td>

                  <td className="py-5 pr-4">
                    <Link
                      href={`/dashboard/properties/${unit.property_id}`}
                      className="text-[#36513e] hover:underline"
                    >
                      {unit.property_name}
                    </Link>
                  </td>

                  <td className="py-5 pr-4">
                    {unit.bedrooms === 0
                      ? "Studio"
                      : `${unit.bedrooms} BR`}
                  </td>

                  <td className="py-5 pr-4">
                    {money(unit.monthly_rent)}
                  </td>

                  <td className="py-5 pr-4">
                    {unit.agent_name || "Unassigned"}
                  </td>

                  <td className="py-5">
                    <span className={`rounded-full px-3 py-1.5 text-xs ${
                      unit.occupied
                        ? "bg-[#e5eddf] text-[#36513e]"
                        : "bg-[#f1ece4] text-[#866b45]"
                    }`}>
                      {unit.occupied
                        ? "Active lease"
                        : "No active lease"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {units.length === 0 && (
            <p className="py-10 text-center text-sm text-gray-500">
              No rental units found.
            </p>
          )}
        </div>
      </section>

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
          Understand every rental unit in your portfolio.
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
