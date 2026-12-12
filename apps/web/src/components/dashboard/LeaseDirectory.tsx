"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Plus, FileText } from "lucide-react";

import type { Lease } from "@/lib/services/leases";

export default function LeaseDirectory({
  leases,
}: {
  leases: Lease[];
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const active = leases.filter(
    lease => lease.status === "active"
  );

  const contractedRent = active.reduce(
    (sum, lease) => sum + Number(lease.monthly_rent),
    0
  );

  const money = (value: number | string) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
    }).format(Number(value));

  const filtered = leases.filter(lease => {
    const term = search.trim().toLowerCase();

    const matches = [
      lease.tenant_name,
      lease.unit_code,
      lease.property_name,
      lease.payment_reference,
    ].some(value =>
      value.toLowerCase().includes(term)
    );

    return matches && (
      status === "all" ||
      lease.status === status
    );
  });

  const metrics = [
    {
      label: "Total agreements",
      value: leases.length,
    },
    {
      label: "Active leases",
      value: active.length,
    },
    {
      label: "Upcoming leases",
      value: leases.filter(
        lease => lease.status === "upcoming"
      ).length,
    },
    {
      label: "Active contracted monthly rent",
      value: money(contractedRent),
    },
  ];

  const statusClass = {
    active: "bg-[#e5eddf] text-[#36513e]",
    upcoming: "bg-blue-50 text-blue-700",
    expired: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="space-y-7">

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {metrics.map((metric, index) => (
          <article
            key={metric.label}
            className={`rounded-2xl p-6 ${
              index === 3
                ? "bg-[#101c18] text-[#c9edb4]"
                : "bg-white"
            }`}
          >
            <p className="text-xs opacity-70">
              {metric.label}
            </p>

            <p className="mt-4 break-words text-2xl font-semibold">
              {metric.value}
            </p>
          </article>
        ))}

      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="relative w-full sm:max-w-xs">

          <Search
            size={18}
            className="absolute left-4 top-3.5 text-gray-400"
          />

          <input
            type="search"
            aria-label="Search leases"
            placeholder="Search leases..."
            value={search}
            onChange={event =>
              setSearch(event.target.value)
            }
            className="w-full rounded-xl border border-black/10 bg-white py-3 pl-11 pr-4 text-sm"
          />

        </div>

        <div className="flex flex-wrap gap-3">

          <select
            aria-label="Filter lease status"
            value={status}
            onChange={event =>
              setStatus(event.target.value)
            }
            className="rounded-xl border border-black/10 bg-white px-4 py-3 text-sm"
          >
            <option value="all">All agreements</option>
            <option value="active">Active</option>
            <option value="upcoming">Upcoming</option>
            <option value="expired">Expired</option>
          </select>

          <Link
            href="/dashboard/leases/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#101c18] px-5 py-3 text-sm font-medium text-[#c9edb4]"
          >
            <Plus size={18} />
            New lease
          </Link>

        </div>
      </div>

      <p aria-live="polite" className="text-xs text-gray-500">
        Showing {filtered.length} of {leases.length} agreements
      </p>

      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">

        {filtered.map(lease => (
          <article
            key={lease.id}
            className="rounded-2xl border border-black/5 bg-white p-6"
          >
            <div className="flex items-center justify-between gap-3">

              <div className="rounded-xl bg-[#e5eddf] p-3 text-[#36513e]">
                <FileText size={25} />
              </div>

              <span className={`rounded-full px-3 py-2 text-xs capitalize ${
                statusClass[lease.status]
              }`}>
                {lease.status}
              </span>

            </div>

            <h2 className="mt-6 font-serif text-3xl">
              {lease.tenant_name}
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              {lease.property_name} / {lease.unit_code}
            </p>

            <div className="my-6 grid grid-cols-2 gap-4 border-y border-gray-100 py-5">

              <div>
                <p className="text-xs text-gray-500">
                  Start date
                </p>

                <p className="mt-2 text-sm font-medium">
                  {lease.start_date}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  End date
                </p>

                <p className="mt-2 text-sm font-medium">
                  {lease.end_date || "Open-ended"}
                </p>
              </div>

            </div>

            <p className="text-xs text-gray-500">
              Agreed monthly rent
            </p>

            <p className="mt-2 text-2xl font-semibold text-[#36513e]">
              {money(lease.monthly_rent)}
            </p>

            <div className="mt-6 rounded-xl bg-[#f5f3ec] p-4">

              <p className="text-xs text-gray-500">
                Payment reference
              </p>

              <p className="mt-2 break-all font-mono text-sm font-semibold">
                {lease.payment_reference}
              </p>

            </div>
          </article>
        ))}

      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">

          <FileText
            size={34}
            className="mx-auto text-gray-400"
          />

          <h2 className="mt-5 font-serif text-3xl">
            {leases.length === 0
              ? "No lease agreements yet."
              : "No matching agreements."}
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            {leases.length === 0
              ? "Register your first tenancy agreement."
              : "Try changing your search or status filter."}
          </p>

          {leases.length === 0 && (
            <Link
              href="/dashboard/leases/new"
              className="mt-6 inline-flex rounded-full bg-[#101c18] px-6 py-3 text-sm text-[#c9edb4]"
            >
              Register lease
            </Link>
          )}

        </div>
      )}

    </div>
  );
}
