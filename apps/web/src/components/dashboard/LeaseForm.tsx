"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import {
  FileText,
  AlertCircle,
  ArrowUpRight,
  LoaderCircle,
} from "lucide-react";

import { createLease } from "@/app/actions/leases";

import type { RentalUnit } from "@/lib/services/units";
import type { Contact } from "@/lib/services/contacts";

export default function LeaseForm({
  units,
  tenants,
}: {
  units: RentalUnit[];
  tenants: Contact[];
}) {
  const [state, action, pending] = useActionState(
    createLease,
    { error: null }
  );

  const [unitId, setUnitId] = useState("");
  const [tenantId, setTenantId] = useState("");
  const [rent, setRent] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const selected = units.find(
    unit => unit.id === unitId
  );

  const fieldClass =
    "w-full rounded-xl border border-black/10 bg-[#fafaf7] px-4 py-4 text-sm text-[#101c18] focus:border-[#587866]";

  const money = (value: number) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      maximumFractionDigits: 2,
    }).format(value);

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_300px]">

      <form
        action={action}
        className="space-y-6 rounded-3xl bg-white p-6 md:p-8"
      >
        <div className="border-b border-black/10 pb-6">
          <p className="text-xs uppercase tracking-widest text-gray-500">
            Tenancy agreement
          </p>

          <h2 className="mt-3 font-serif text-3xl">
            Lease information
          </h2>
        </div>

        {state.error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-800"
          >
            <AlertCircle size={18} className="shrink-0" />
            {state.error}
          </div>
        )}

        <div>
          <label
            htmlFor="tenant_id"
            className="mb-3 block text-sm font-medium"
          >
            Registered tenant
          </label>

          <select
            id="tenant_id"
            name="tenant_id"
            required
            value={tenantId}
            onChange={event =>
              setTenantId(event.target.value)
            }
            className={fieldClass}
          >
            <option value="">Select a tenant</option>

            {tenants.map(tenant => (
              <option
                key={tenant.id}
                value={tenant.id}
              >
                {tenant.name}
                {tenant.email ? ` — ${tenant.email}` : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="unit_id"
            className="mb-3 block text-sm font-medium"
          >
            Rental unit
          </label>

          <select
            id="unit_id"
            name="unit_id"
            required
            value={unitId}
            onChange={event => {
              const id = event.target.value;

              setUnitId(id);

              const unit = units.find(
                item => item.id === id
              );

              setRent(unit?.monthly_rent ?? "");
            }}
            className={fieldClass}
          >
            <option value="">Select a rental unit</option>

            {units.map(unit => (
              <option key={unit.id} value={unit.id}>
                {unit.property_name} — {unit.code}
                {unit.occupied ? " (Active lease)" : ""}
              </option>
            ))}
          </select>

          <p className="mt-2 text-xs text-gray-500">
            Overlapping lease periods will be rejected.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">

          <div>
            <label
              htmlFor="start_date"
              className="mb-3 block text-sm font-medium"
            >
              Start date
            </label>

            <input
              id="start_date"
              name="start_date"
              type="date"
              required
              value={start}
              onChange={event =>
                setStart(event.target.value)
              }
              className={fieldClass}
            />
          </div>

          <div>
            <label
              htmlFor="end_date"
              className="mb-3 block text-sm font-medium"
            >
              End date (optional)
            </label>

            <input
              id="end_date"
              name="end_date"
              type="date"
              min={start || undefined}
              value={end}
              onChange={event =>
                setEnd(event.target.value)
              }
              className={fieldClass}
            />
          </div>

        </div>

        <p className="text-xs leading-relaxed text-gray-500">
          Leave the end date empty for an open-ended
          tenancy. The end date is inclusive.
        </p>

        <div>
          <label
            htmlFor="monthly_rent"
            className="mb-3 block text-sm font-medium"
          >
            Agreed monthly rent (KES)
          </label>

          <input
            id="monthly_rent"
            name="monthly_rent"
            type="number"
            required
            min="0.01"
            max="999999999999.99"
            step="0.01"
            value={rent}
            onChange={event =>
              setRent(event.target.value)
            }
            className={fieldClass}
          />

          <p className="mt-2 text-xs text-gray-500">
            Contractual rent may differ from the
            advertised rental price.
          </p>
        </div>

        <div className="rounded-xl bg-[#e5eddf] p-4 text-xs leading-relaxed text-[#36513e]">
          A unique payment reference will be generated
          automatically when the agreement is registered.
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-6">

          <Link
            href="/dashboard/leases"
            className="text-sm text-gray-500"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={pending || !unitId || !tenantId}
            className="flex items-center gap-4 rounded-full bg-[#101c18] px-6 py-4 text-sm font-semibold text-[#c9edb4] disabled:opacity-50"
          >
            {pending ? "Registering..." : "Register lease"}

            {pending
              ? <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              : <ArrowUpRight size={18} />}
          </button>

        </div>
      </form>

      <aside className="rounded-3xl bg-[#101c18] p-7 text-white">

        <FileText
          size={38}
          strokeWidth={1.2}
          className="text-[#c9edb4]"
        />

        <p className="mt-6 text-xs uppercase tracking-widest text-[#c9edb4]">
          Tenancy intelligence
        </p>

        <h2 className="mt-4 font-serif text-4xl">
          A place to belong.
        </h2>

        {selected && (
          <div className="mt-7 border-t border-white/15 pt-5">
            <p className="text-xs text-white/60">
              Selected rental unit
            </p>

            <p className="mt-2 font-medium">
              {selected.property_name}
            </p>

            <p className="mt-1 text-sm text-[#c9edb4]">
              {selected.code}
            </p>
          </div>
        )}

        <div className="mt-7 border-t border-white/15 pt-5">
          <p className="text-xs text-white/60">
            Contractual monthly rent
          </p>

          <p className="mt-3 break-words text-2xl text-[#c9edb4]">
            {money(Number(rent) || 0)}
          </p>
        </div>

        <div className="mt-6 border-t border-white/15 pt-5">
          <p className="text-xs text-white/60">
            12-month rental equivalent
          </p>

          <p className="mt-3 break-words text-2xl text-[#c9edb4]">
            {money((Number(rent) || 0) * 12)}
          </p>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-white/50">
          These figures represent agreed rental amounts,
          not payments received or the total value of
          a fixed-duration lease.
        </p>

      </aside>
    </div>
  );
}
