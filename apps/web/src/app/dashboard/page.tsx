import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  Building2,
  House,
  Wallet,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";
import { getProperties } from "@/lib/services/properties";
import { getDashboardSummary } from "@/lib/services/dashboard";

function money(value: string | number) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

async function DashboardContent() {
  await connection();

  const [summary, properties] = await Promise.all([
    getDashboardSummary(),
    getProperties(),
  ]);

  const metrics = [
    {
      label: "Total developments",
      value: summary.total_properties,
      icon: Building2,
    },
    {
      label: "Rental units",
      value: summary.total_units,
      icon: House,
    },
    {
      label: "Monthly potential",
      value: money(summary.monthly_rent_potential),
      icon: Wallet,
    },
    {
      label: "Occupancy rate",
      value: `${summary.occupancy_rate}%`,
      icon: TrendingUp,
    },
  ];

  const maxRent = Math.max(
    1,
    ...properties.map(
      p => Number(p.potential_monthly_rent)
    )
  );

  return (
    <div className="space-y-8">

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;

          return (
            <article
              key={metric.label}
              className={`rounded-2xl p-6 transition-transform
                duration-300 hover:-translate-y-1 ${
                index === 2
                  ? "bg-[#101c18] text-[#c9edb4]"
                  : "bg-white text-[#101c18]"
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon size={22} />
                <ArrowUpRight size={16} className="opacity-40" />
              </div>

              <p className="mt-6 text-sm opacity-70">
                {metric.label}
              </p>

              <p className="mt-2 break-words text-3xl font-medium">
                {metric.value}
              </p>
            </article>
          );
        })}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">

        <article className="rounded-2xl bg-white p-7 lg:col-span-2">
          <p className="text-xs uppercase tracking-widest text-gray-500">
            Portfolio performance
          </p>

          <h2 className="mt-3 font-serif text-3xl">
            Rental potential
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Monthly potential by property
          </p>

          <div className="mt-8 space-y-6">
            {properties.map(property => (
              <div key={property.id}>
                <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
                  <span>{property.name}</span>
                  <span className="font-medium">
                    {money(property.potential_monthly_rent)}
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-[#edf0e9]">
                  <div
                    className="h-full rounded-full bg-[#587866]"
                    style={{
                      width: `${
                        Number(property.potential_monthly_rent)
                        / maxRent * 100
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-2xl bg-[#101c18] p-7 text-white">
          <p className="text-xs uppercase tracking-widest text-[#c9edb4]">
            Portfolio insights
          </p>

          <h2 className="mt-3 font-serif text-4xl">
            A bigger picture.
          </h2>

          <p className="mt-8 text-sm text-white/60">
            Annual rental potential
          </p>

          <p className="mt-2 break-words text-3xl text-[#c9edb4]">
            {money(summary.annual_rent_potential)}
          </p>

          <div className="mt-8 space-y-5 border-t border-white/20 pt-6">
            {[
              ["Occupied units", summary.occupied_units],
              ["Vacant units", summary.vacant_units],
              ["Registered agents", summary.total_agents],
              ["Registered tenants", summary.total_tenants],
              ["Open repairs", summary.open_repairs],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-3 text-sm"
              >
                <span className="text-white/70">{label}</span>
                <span>{value}</span>
              </div>
            ))}
          </div>
        </article>

      </section>

      <section className="rounded-2xl bg-white p-7">
        <p className="text-xs uppercase tracking-widest text-gray-500">
          Asset management
        </p>

        <h2 className="mt-3 font-serif text-3xl">
          Property portfolio
        </h2>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500">
                <th className="px-3 py-4">Property</th>
                <th className="px-3 py-4">Location</th>
                <th className="px-3 py-4">Type</th>
                <th className="px-3 py-4">Units</th>
                <th className="px-3 py-4 text-right">Monthly potential</th>
              </tr>
            </thead>

            <tbody>
              {properties.map(property => (
                <tr
                  key={property.id}
                  className="border-b border-gray-100 hover:bg-[#f5f3ec]"
                >
                  <td className="px-3 py-5 font-medium">
                    {property.name}
                  </td>
                  <td className="px-3 py-5">
                    {property.location}
                  </td>
                  <td className="px-3 py-5 capitalize">
                    {property.kind}
                  </td>
                  <td className="px-3 py-5">
                    {property.units}
                  </td>
                  <td className="px-3 py-5 text-right">
                    {money(property.potential_monthly_rent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#f5f3ec] text-[#101c18]">
      <header className="flex items-center justify-between bg-[#101c18] px-6 py-5 text-white md:px-12">
        <Link
          href="/"
          className="font-serif text-3xl text-[#c9edb4]"
        >
          rent360.
        </Link>

        <span className="text-sm text-white/60">
          Owner workspace
        </span>
      </header>

      <div className="mx-auto max-w-[1600px] px-6 py-10 md:px-12">

        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          Workspace / Overview
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Your portfolio, in focus.
        </h1>

        <p className="mb-10 mt-3 text-gray-600">
          A clearer perspective on every property.
        </p>

        <Suspense fallback={
          <div className="animate-pulse rounded-2xl bg-white p-10">
            Loading your portfolio...
          </div>
        }>
          <DashboardContent />
        </Suspense>

        <footer className="mt-12 border-t border-gray-200 py-6 text-sm text-gray-500">
          Rent360 — Development workspace
        </footer>

      </div>
    </main>
  );
}
