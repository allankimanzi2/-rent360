"use client";

import { useActionState, useState } from "react";
import { Wrench, Plus } from "lucide-react";

import {
  createRepair,
  updateRepairStatus,
} from "@/app/actions/operations";

import type { Repair } from "@/lib/services/operations";
import type { RentalUnit } from "@/lib/services/units";

const initial = {
  error: null,
  message: null,
};

const field =
  "w-full rounded-xl border border-black/10 bg-[#fafaf7] px-4 py-3 text-sm";

const button =
  "inline-flex items-center gap-2 rounded-full bg-[#101c18] px-5 py-3 text-sm font-medium text-[#c9edb4] disabled:opacity-40";

function money(value: string | number) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
  }).format(Number(value));
}

const transitions: Record<string, string[]> = {
  reported: ["approved", "cancelled"],
  approved: ["in_progress", "cancelled"],
  in_progress: ["completed"],
  completed: [],
  cancelled: [],
};

function RepairCard({ repair }: { repair: Repair }) {
  const [state, action, pending] = useActionState(
    updateRepairStatus,
    initial
  );

  const options = transitions[repair.status] ?? [];

  return (
    <article className="rounded-3xl bg-white p-6">

      <div className="flex items-center justify-between gap-4">
        <div className="rounded-xl bg-[#e5eddf] p-3 text-[#36513e]">
          <Wrench size={24} />
        </div>

        <span className="rounded-full bg-[#f1ece4] px-3 py-2 text-xs capitalize">
          {repair.status.replaceAll("_", " ")}
        </span>
      </div>

      <h3 className="mt-5 font-serif text-2xl">
        {repair.property_name}
      </h3>

      <p className="mt-1 text-sm text-gray-500">
        {repair.unit_code}
      </p>

      <p className="mt-5 whitespace-pre-wrap break-words text-sm leading-relaxed">
        {repair.description}
      </p>

      <div className="my-6 grid grid-cols-2 gap-4 border-y border-gray-100 py-5">

        <div>
          <p className="text-xs text-gray-500">
            Estimated cost
          </p>

          <p className="mt-2 font-semibold">
            {repair.estimated_cost === null
              ? "Not estimated"
              : money(repair.estimated_cost)}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">
            Recorded expenses
          </p>

          <p className="mt-2 font-semibold">
            {money(repair.actual_cost)}
          </p>
        </div>

      </div>

      {options.length > 0 && (
        <form action={action} className="space-y-3">

          <input
            type="hidden"
            name="repair_id"
            value={repair.id}
          />

          <select
            name="status"
            aria-label="Next repair status"
            className={field}
            required
          >
            {options.map(status => (
              <option key={status} value={status}>
                {status.replaceAll("_", " ")}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={pending}
            className={button}
          >
            {pending ? "Updating..." : "Update status"}
          </button>

        </form>
      )}

      {state.error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      {state.message && (
        <p role="status" className="mt-3 text-sm text-[#36513e]">
          {state.message}
        </p>
      )}

    </article>
  );
}

export default function MaintenanceWorkspace({
  repairs,
  units,
}: {
  repairs: Repair[];
  units: RentalUnit[];
}) {
  const [state, action, pending] = useActionState(
    createRepair,
    initial
  );

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const filtered = repairs.filter(repair => {
    const term = search.trim().toLowerCase();

    return [
      repair.property_name,
      repair.unit_code,
      repair.description,
    ].some(value =>
      value.toLowerCase().includes(term)
    ) && (
      status === "all" || repair.status === status
    );
  });

  const open = repairs.filter(repair =>
    !["completed", "cancelled"].includes(repair.status)
  );

  return (
    <div className="space-y-8">

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Total requests", repairs.length],
          ["Open requests", open.length],
          ["In progress", repairs.filter(r =>
            r.status === "in_progress").length],
          ["Completed", repairs.filter(r =>
            r.status === "completed").length],
        ].map(([label, value]) => (
          <article
            key={label}
            className="rounded-2xl bg-white p-6"
          >
            <p className="text-xs text-gray-500">{label}</p>
            <p className="mt-4 text-3xl font-semibold">{value}</p>
          </article>
        ))}
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className={button}
        >
          <Plus size={18} />
          {showForm ? "Close form" : "Report repair"}
        </button>
      </div>

      {showForm && (
        <form
          action={action}
          className="max-w-3xl space-y-5 rounded-3xl bg-white p-7"
        >
          <h2 className="font-serif text-3xl">
            Register maintenance request.
          </h2>

          <label className="block text-sm">
            Rental unit
            <select
              name="unit_id"
              required
              className={`${field} mt-2`}
            >
              <option value="">Select rental unit</option>

              {units.map(unit => (
                <option key={unit.id} value={unit.id}>
                  {unit.property_name} — {unit.code}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            Repair description
            <textarea
              name="description"
              rows={4}
              required
              minLength={5}
              maxLength={2000}
              className={`${field} mt-2`}
            />
          </label>

          <label className="block text-sm">
            Estimated cost (KES, optional)
            <input
              name="estimated_cost"
              type="number"
              min="0"
              max="999999999999.99"
              step="0.01"
              className={`${field} mt-2`}
            />
          </label>

          <button
            type="submit"
            disabled={pending}
            className={button}
          >
            {pending ? "Saving..." : "Register repair"}
          </button>
        </form>
      )}

      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {state.error}
        </p>
      )}

      {state.message && (
        <p role="status" className="rounded-xl bg-[#e5eddf] p-4 text-sm text-[#36513e]">
          {state.message}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">

        <input
          type="search"
          aria-label="Search repairs"
          placeholder="Search maintenance requests..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className={field}
        />

        <select
          aria-label="Filter repairs"
          value={status}
          onChange={e => setStatus(e.target.value)}
          className={field}
        >
          {[
            "all",
            "reported",
            "approved",
            "in_progress",
            "completed",
            "cancelled",
          ].map(value => (
            <option key={value} value={value}>
              {value.replaceAll("_", " ")}
            </option>
          ))}
        </select>

      </div>

      <section className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">

        {filtered.map(repair => (
          <RepairCard key={repair.id} repair={repair} />
        ))}

      </section>

      {filtered.length === 0 && (
        <div className="rounded-2xl bg-white p-12 text-center">

          <Wrench size={32} className="mx-auto text-gray-400" />

          <h2 className="mt-4 font-serif text-3xl">
            No maintenance requests found.
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Report a repair or change your search filters.
          </p>

        </div>
      )}

    </div>
  );
}
