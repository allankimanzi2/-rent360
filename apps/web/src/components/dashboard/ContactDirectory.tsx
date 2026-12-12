"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Users,
  Contact as ContactIcon,
  Search,
  Plus,
  Pencil,
  Mail,
  Phone,
} from "lucide-react";

import type {
  Contact,
  ContactKind,
} from "@/lib/services/contacts";

export default function ContactDirectory({
  contacts,
  kind,
}: {
  contacts: Contact[];
  kind: ContactKind;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const isAgent = kind === "agents";
  const label = isAgent ? "agent" : "tenant";

  const filtered = contacts.filter(contact => {
    const term = search.trim().toLowerCase();

    const matchesSearch = [
      contact.name,
      contact.email ?? "",
      contact.phone ?? "",
    ].some(value =>
      value.toLowerCase().includes(term)
    );

    return matchesSearch && (
      status === "all" ||
      (status === "assigned" && contact.unit_count > 0) ||
      (status === "unassigned" && contact.unit_count === 0)
    );
  });

  const assigned = contacts.filter(
    contact => contact.unit_count > 0
  ).length;

  const potential = contacts.reduce(
    (sum, contact) =>
      sum + Number(contact.monthly_potential),
    0
  );

  const money = (value: number | string) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      maximumFractionDigits: 2,
    }).format(Number(value));

  const metrics = [
    {
      label: `Registered ${kind}`,
      value: contacts.length,
    },
    {
      label: isAgent
        ? "Agents with assignments"
        : "Tenants with active leases",
      value: assigned,
    },
    {
      label: isAgent
        ? "Assigned monthly potential"
        : "Without active leases",
      value: isAgent
        ? money(potential)
        : contacts.length - assigned,
    },
  ];

  return (
    <div className="space-y-7">

      <section className="grid gap-4 sm:grid-cols-3">
        {metrics.map((metric, index) => (
          <article
            key={metric.label}
            className={`rounded-2xl p-6 ${
              index === 2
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
            aria-label={`Search ${kind}`}
            placeholder={`Search ${kind}...`}
            value={search}
            onChange={event => setSearch(event.target.value)}
            className="w-full rounded-xl border border-black/10 bg-white py-3 pl-11 pr-4 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-3">

          <select
            aria-label="Filter contact status"
            value={status}
            onChange={event => setStatus(event.target.value)}
            className="rounded-xl border border-black/10 bg-white px-4 py-3 text-sm"
          >
            <option value="all">All records</option>

            <option value="assigned">
              {isAgent ? "Assigned" : "Active lease"}
            </option>

            <option value="unassigned">
              {isAgent ? "Unassigned" : "No active lease"}
            </option>
          </select>

          <Link
            href={`/dashboard/${kind}/new`}
            className="inline-flex items-center gap-2 rounded-full bg-[#101c18] px-5 py-3 text-sm font-medium text-[#c9edb4]"
          >
            <Plus size={18} />
            Add {label}
          </Link>

        </div>
      </div>

      <p
        aria-live="polite"
        className="text-xs text-gray-500"
      >
        Showing {filtered.length} of {contacts.length} {kind}
      </p>

      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">

        {filtered.map(contact => (
          <article
            key={contact.id}
            className="rounded-2xl border border-black/5 bg-white p-6 transition-shadow hover:shadow-md"
          >

            <div className="flex items-start justify-between gap-3">

              <div className="rounded-2xl bg-[#e5eddf] p-4 text-[#36513e]">
                {isAgent
                  ? <ContactIcon size={27} />
                  : <Users size={27} />}
              </div>

              <span className={`rounded-full px-3 py-2 text-xs ${
                contact.unit_count > 0
                  ? "bg-[#e5eddf] text-[#36513e]"
                  : "bg-[#f1ece4] text-[#866b45]"
              }`}>
                {contact.unit_count > 0
                  ? isAgent ? "Assigned" : "Active lease"
                  : isAgent ? "Unassigned" : "No active lease"}
              </span>
            </div>

            <h2 className="mt-6 break-words font-serif text-3xl">
              {contact.name}
            </h2>

            <div className="mt-4 space-y-3 text-xs text-gray-600">

              <p className="flex items-center gap-2 break-all">
                <Mail size={15} className="shrink-0" />
                {contact.email || "No email registered"}
              </p>

              <p className="flex items-center gap-2">
                <Phone size={15} className="shrink-0" />
                {contact.phone || "No phone registered"}
              </p>

            </div>

            <div className="my-6 grid grid-cols-2 gap-4 border-y border-gray-100 py-5">

              <div>
                <p className="text-xs text-gray-500">
                  {isAgent
                    ? "Assigned units"
                    : "Units under active leases"}
                </p>

                <p className="mt-2 text-xl font-semibold">
                  {contact.unit_count}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Developments
                </p>

                <p className="mt-2 text-xl font-semibold">
                  {contact.property_count}
                </p>
              </div>

            </div>

            {isAgent && (
              <div className="mb-6 rounded-xl bg-[#f5f3ec] p-4">
                <p className="text-xs text-gray-500">
                  Monthly rental potential
                </p>

                <p className="mt-2 text-xl font-semibold text-[#36513e]">
                  {money(contact.monthly_potential)}
                </p>
              </div>
            )}

            <div className="flex justify-end">
              <Link
                href={`/dashboard/${kind}/${contact.id}/edit`}
                className="inline-flex items-center gap-2 rounded-full bg-[#101c18] px-5 py-3 text-xs font-medium text-[#c9edb4]"
              >
                <Pencil size={15} />
                Edit {label}
              </Link>
            </div>

          </article>
        ))}

      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">

          <Users
            size={34}
            className="mx-auto text-gray-400"
          />

          <h2 className="mt-5 font-serif text-3xl">
            {contacts.length === 0
              ? `No ${kind} registered`
              : "No matching records"}
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            {contacts.length === 0
              ? `Register your first ${label} to get started.`
              : "Try changing your search or filters."}
          </p>

          {contacts.length === 0 ? (
            <Link
              href={`/dashboard/${kind}/new`}
              className="mt-6 inline-flex rounded-full bg-[#101c18] px-6 py-3 text-sm text-[#c9edb4]"
            >
              Add {label}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatus("all");
              }}
              className="mt-6 text-sm text-[#36513e] underline"
            >
              Clear filters
            </button>
          )}

        </div>
      )}

    </div>
  );
}
