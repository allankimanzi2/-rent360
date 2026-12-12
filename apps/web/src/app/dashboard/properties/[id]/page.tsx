import { Suspense } from "react";
import { Plus, Pencil } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Building2, MapPin } from "lucide-react";

import { getProperties } from "@/lib/services/properties";
import { getUnits } from "@/lib/services/units";

function money(value: string) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
  }).format(Number(value));
}

async function PropertyDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();

  const { id } = await params;

  if (!/^[1-9][0-9]{0,18}$/.test(id)) {
    notFound();
  }

  const properties = await getProperties();

  const property = properties.find(p => p.id === id);

  if (!property) notFound();

  const units = await getUnits(property.id);

  const occupied = units.filter(u => u.occupied).length;

  return (
    <main className="space-y-7">
      <div className="flex flex-wrap justify-end gap-3">

<Link
  href={`/dashboard/properties/${property.id}/edit`}
  className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-3 text-sm font-medium"
>
  <Pencil size={16} />
  Edit property
</Link>

<Link
  href={`/dashboard/units/new?property=${property.id}`}
  className="inline-flex items-center gap-2 rounded-full bg-[#101c18] px-5 py-3 text-sm font-medium text-[#c9edb4]"
>
  <Plus size={18} />
  Add rental unit
</Link>

</div>
      <div className="flex justify-end">
  <Link
    href={`/dashboard/properties/${property.id}/edit`}
    className="inline-flex items-center gap-3 rounded-full bg-[#101c18] px-5 py-3 text-sm text-[#c9edb4]"
  >
    <Pencil size={17} />
    Edit property
  </Link>
</div>
      <Link
        href="/dashboard/properties"
        className="inline-flex items-center gap-2 text-sm text-[#526359] hover:text-[#101c18]"
      >
        <ArrowLeft size={17} />
        Back to properties
      </Link>

      <section className="rounded-3xl bg-[#101c18] p-7 text-white md:p-10">
        <Building2
          size={42}
          strokeWidth={1.2}
          className="text-[#c9edb4]"
        />

        <p className="mt-6 text-xs uppercase tracking-widest text-[#c9edb4]">
          {property.kind} / Property profile
        </p>

        <h1 className="mt-4 font-serif text-4xl md:text-6xl">
          {property.name}
        </h1>

        <p className="mt-4 flex items-center gap-2 text-sm text-white/65">
          <MapPin size={16} />
          {property.location}
        </p>

        <p className="mt-3 text-xs text-white/60">
          {property.ownership === "whole"
            ? "Whole development"
            : "Individually owned rental units"}
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Rental units", units.length],
          ["Active leases", occupied],
          ["Without active leases", units.length - occupied],
          [
            "Monthly potential",
            money(property.potential_monthly_rent),
          ],
        ].map(([label, value]) => (
          <article
            key={label}
            className="rounded-2xl bg-white p-5"
          >
            <p className="text-xs text-gray-500">{label}</p>

            <p className="mt-4 break-words text-2xl font-semibold">
              {value}
            </p>
          </article>
        ))}
      </section>

      <section className="rounded-2xl bg-white p-6">
        <h2 className="font-serif text-3xl">Rental units</h2>

        <p className="mt-2 text-xs text-gray-500">
          Units registered under this development.
        </p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs text-gray-500">
                <th className="py-4 pr-4">Unit code</th>
                <th className="py-4 pr-4">Bedrooms</th>
                <th className="py-4 pr-4">Monthly rent</th>
                <th className="py-4 pr-4">Agent</th>
                <th className="py-4">Lease status</th>
              </tr>
            </thead>

            <tbody>
              {units.map(unit => (
                <tr
                  key={unit.id}
                  className="border-b border-gray-100 hover:bg-[#f5f3ec]"
                >
                  <td className="py-5 pr-4 font-semibold">
  <Link
    href={`/dashboard/units/${unit.id}/edit`}
    className="inline-flex items-center gap-2 text-[#36513e] hover:underline"
  >
    {unit.code}
    <Pencil size={13} />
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
                    <span className={`inline-flex rounded-full px-3 py-1.5 text-xs ${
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
              No rental units have been registered.
            </p>
          )}
        </div>
      </section>

    </main>
  );
}

export default function PropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse rounded-2xl bg-white p-10">
          Loading property details...
        </div>
      }
    >
      <PropertyDetails params={params} />
    </Suspense>
  );
}
