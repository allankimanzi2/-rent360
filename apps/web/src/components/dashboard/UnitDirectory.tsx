"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Pencil, Plus } from "lucide-react";

import type {
  RentalUnit,
} from "@/lib/services/units";

export default function UnitDirectory({
  units,
}: {
  units: RentalUnit[];
}) {
  const [search, setSearch] = useState("");
  const [property, setProperty] = useState("all");
  const [bedrooms, setBedrooms] = useState("all");
  const [status, setStatus] = useState("all");

  const properties = Array.from(
    new Map(
      units.map(unit => [
        unit.property_id,
        unit.property_name,
      ])
    )
  );

  const bedroomOptions = Array.from(
    new Set(units.map(unit => unit.bedrooms))
  ).sort((a, b) => a - b);

  const filtered = units.filter(unit => {
    const term = search.trim().toLowerCase();

    const matchesSearch = [
      unit.code,
      unit.property_name,
      unit.agent_name ?? "",
    ].some(value =>
      value.toLowerCase().includes(term)
    );

    return (
      matchesSearch &&
      (
        property === "all" ||
        unit.property_id === property
      ) &&
      (
        bedrooms === "all" ||
        String(unit.bedrooms) === bedrooms
      ) &&
      (
        status === "all" ||
        (status === "occupied" && unit.occupied) ||
        (status === "unoccupied" && !unit.occupied)
      )
    );
  });

  const money = (value: string) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
    }).format(Number(value));

  const fieldClass =
    "rounded-xl border border-black/10 bg-white px-4 py-3 text-sm";

  return (
    <section className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl">
            Unit directory
          </h2>

          <p className="mt-2 text-xs text-gray-500">
            Manage and explore your registered rental units.
          </p>
        </div>

        <Link
          href="/dashboard/units/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#101c18] px-5 py-3 text-sm text-[#c9edb4]"
        >
          <Plus size={18} />
          Add rental unit
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-3.5 text-gray-400"
          />

          <input
            type="search"
            aria-label="Search rental units"
            placeholder="Search units..."
            value={search}
            onChange={event =>
              setSearch(event.target.value)
            }
            className="w-full rounded-xl border border-black/10 bg-white py-3 pl-10 pr-3 text-sm"
          />
        </div>

        <select
          aria-label="Filter by property"
          value={property}
          onChange={event =>
            setProperty(event.target.value)
          }
          className={fieldClass}
        >
          <option value="all">
            All properties
          </option>

          {properties.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by bedrooms"
          value={bedrooms}
          onChange={event =>
            setBedrooms(event.target.value)
          }
          className={fieldClass}
        >
          <option value="all">
            All unit types
          </option>

          {bedroomOptions.map(number => (
            <option
              key={number}
              value={String(number)}
            >
              {number === 0
                ? "Studio"
                : `${number} BR`}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by lease status"
          value={status}
          onChange={event =>
            setStatus(event.target.value)
          }
          className={fieldClass}
        >
          <option value="all">
            All lease statuses
          </option>

          <option value="occupied">
            Active lease
          </option>

          <option value="unoccupied">
            No active lease
          </option>
        </select>

      </div>

      <div className="flex items-center justify-between">
        <p
          aria-live="polite"
          className="text-xs text-gray-500"
        >
          Showing {filtered.length} of {units.length} units
        </p>

        <button
          type="button"
          onClick={() => {
            setSearch("");
            setProperty("all");
            setBedrooms("all");
            setStatus("all");
          }}
          className="text-xs text-[#36513e] underline"
        >
          Clear filters
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white p-5">

        <table className="w-full min-w-[900px] text-left text-sm">

          <thead>
            <tr className="border-b border-gray-200 text-xs text-gray-500">
              <th className="py-4 pr-4">Unit</th>
              <th className="py-4 pr-4">Property</th>
              <th className="py-4 pr-4">Type</th>
              <th className="py-4 pr-4">Monthly rent</th>
              <th className="py-4 pr-4">Agent</th>
              <th className="py-4 pr-4">Lease status</th>
              <th className="py-4">Action</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map(unit => (
              <tr
                key={unit.id}
                className="border-b border-gray-100 hover:bg-[#f5f3ec]"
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

                <td className="py-5 pr-4">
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

                <td className="py-5">
                  <Link
                    href={`/dashboard/units/${unit.id}/edit`}
                    aria-label={`Edit ${unit.code}`}
                    className="inline-flex items-center gap-2 text-xs text-[#36513e] hover:underline"
                  >
                    <Pencil size={15} />
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>

        </table>

        {filtered.length === 0 && (
          <div className="py-14 text-center">
            <Search
              size={30}
              className="mx-auto text-gray-400"
            />

            <h3 className="mt-4 font-serif text-3xl">
              No matching units
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Try changing your search or filters.
            </p>
          </div>
        )}

      </div>
    </section>
  );
}
