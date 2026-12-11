"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Building2,
  House,
  Search,
  ArrowUpRight,
  MapPin,
} from "lucide-react";
import type { PropertySummary } from "@/lib/services/properties";

export default function PropertyDirectory({
  properties,
}: {
  properties: PropertySummary[];
}) {
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("all");

  const money = (value: string) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      maximumFractionDigits: 0,
    }).format(Number(value));

  const filtered = properties.filter(property => {
    const term = search.trim().toLowerCase();

    const matchesSearch =
      property.name.toLowerCase().includes(term) ||
      property.location.toLowerCase().includes(term);

    const matchesKind =
      kind === "all" || property.kind === kind;

    return matchesSearch && matchesKind;
  });

  return (
    <div className="space-y-7">

      <section className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {[
          ["Developments", properties.length],
          [
            "Apartments",
            properties.filter(p => p.kind === "apartment").length,
          ],
          [
            "Plots",
            properties.filter(p => p.kind === "plot").length,
          ],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-2xl border border-black/5 bg-white p-5"
          >
            <p className="text-xs text-gray-500">{label}</p>
            <p className="mt-3 text-3xl font-semibold">{value}</p>
          </div>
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
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search properties..."
            aria-label="Search properties"
            className="w-full rounded-xl border border-black/10 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-[#587866]"
          />
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl border border-black/5 bg-white p-1">
          {[
            ["all", "All"],
            ["apartment", "Apartments"],
            ["plot", "Plots"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={kind === value}
              onClick={() => setKind(value)}
              className={`rounded-lg px-4 py-2 text-xs transition-colors ${
                kind === value
                  ? "bg-[#101c18] text-[#c9edb4]"
                  : "text-gray-600 hover:bg-[#f5f3ec]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

      </div>

      <p className="text-xs text-gray-500" aria-live="polite">
        Showing {filtered.length} of {properties.length} developments
      </p>

      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">

        {filtered.map(property => (
          <article
            key={property.id}
            className="group rounded-2xl border border-black/5 bg-white p-6 transition-all hover:border-[#587866]/40 hover:shadow-md"
          >
            <div className="flex items-start justify-between">

              <div className="rounded-2xl bg-[#e5eddf] p-4 text-[#36513e]">
                {property.kind === "apartment" ? (
                  <Building2 size={27} />
                ) : (
                  <House size={27} />
                )}
              </div>

              <span className="rounded-full bg-[#f0f2ed] px-3 py-2 text-[10px] capitalize tracking-wider text-[#526359]">
                {property.kind}
              </span>

            </div>

            <h2 className="mt-6 font-serif text-3xl">
              {property.name}
            </h2>

            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
              <MapPin size={14} />
              {property.location}
            </div>

            <div className="my-6 grid grid-cols-2 gap-4 border-y border-gray-100 py-5">
              <div>
                <p className="text-xs text-gray-500">
                  Rental units
                </p>

                <p className="mt-2 text-xl font-semibold">
                  {property.units}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Monthly potential
                </p>

                <p className="mt-2 break-words text-lg font-semibold">
                  {money(property.potential_monthly_rent)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-gray-500">
                {property.ownership === "whole"
                  ? "Whole development"
                  : "Selected units"}
              </span>

              <Link
                href={`/dashboard/properties/${property.id}`}
                className="flex items-center gap-2 rounded-full bg-[#101c18] px-4 py-3 text-xs font-medium text-[#c9edb4] transition-colors hover:bg-[#36513e]"
              >
                View property
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </article>
        ))}

      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <Search size={32} className="mx-auto text-gray-400" />

          <h2 className="mt-5 font-serif text-3xl">
            No matching properties
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Try another name, location or property type.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setKind("all");
            }}
            className="mt-5 rounded-full bg-[#101c18] px-5 py-3 text-xs text-[#c9edb4]"
          >
            Clear filters
          </button>
        </div>
      )}

    </div>
  );
}
