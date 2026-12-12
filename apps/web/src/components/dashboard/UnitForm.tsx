"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import {
  House,
  ArrowUpRight,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import {
  createUnit,
  updateUnit,
} from "@/app/actions/units";

interface UnitData {
  id: string;
  property_id: string;
  agent_id: string | null;
  code: string;
  bedrooms: number;
  monthly_rent: string;
}

interface UnitFormProps {
  properties: {
    id: string;
    name: string;
  }[];

  agents: {
    id: string;
    name: string;
  }[];

  propertyId?: string;

  unit?: UnitData;
}

export default function UnitForm({
  properties,
  agents,
  propertyId,
  unit,
}: UnitFormProps) {
  const editing = Boolean(unit);

  const action = unit
    ? updateUnit.bind(null, unit.id)
    : createUnit;

  const [state, formAction, pending] = useActionState(
    action,
    { error: null }
  );

  const [rent, setRent] = useState(
    unit?.monthly_rent ?? ""
  );

  const [selectedProperty, setSelectedProperty] =
    useState(
      unit?.property_id ??
      propertyId ??
      properties[0]?.id ??
      ""
    );

  const fieldClass =
    "w-full rounded-xl border border-black/10 bg-[#fafaf7] px-4 py-4 text-sm text-[#101c18] focus:border-[#587866]";

  const money = (value: number) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      maximumFractionDigits: 2,
    }).format(value);

  const annualPotential =
    Number.isFinite(Number(rent))
      ? Math.max(0, Number(rent)) * 12
      : 0;

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_300px]">

      <form
        action={formAction}
        className="space-y-6 rounded-3xl bg-white p-6 md:p-8"
      >
        <div className="border-b border-black/10 pb-6">
          <p className="text-xs uppercase tracking-widest text-gray-500">
            Rental asset
          </p>

          <h2 className="mt-3 font-serif text-3xl">
            Unit information
          </h2>
        </div>

        {state.error && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-800"
          >
            <AlertCircle size={18} />
            {state.error}
          </div>
        )}

        <div>
          <label
            htmlFor="property_id"
            className="mb-3 block text-sm font-medium"
          >
            Property development
          </label>

          {editing && (
            <input
              type="hidden"
              name="property_id"
              value={selectedProperty}
            />
          )}

          <select
            id="property_id"
            name="property_id"
            required
            disabled={editing}
            value={selectedProperty}
            onChange={event =>
              setSelectedProperty(event.target.value)
            }
            className={fieldClass}
          >
            <option value="">
              Select a development
            </option>

            {properties.map(property => (
              <option
                key={property.id}
                value={property.id}
              >
                {property.name}
              </option>
            ))}
          </select>

          {editing && (
            <p className="mt-2 text-xs text-gray-500">
              Moving an existing unit between properties
              is not supported in this version.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="code"
            className="mb-3 block text-sm font-medium"
          >
            Unit code
          </label>

          <input
            id="code"
            name="code"
            required
            minLength={2}
            maxLength={50}
            pattern="[A-Za-z0-9_\\-]+"
            defaultValue={unit?.code ?? ""}
            placeholder="e.g. MH-A02"
            className={fieldClass}
          />

          <p className="mt-2 text-xs text-gray-500">
            A unique identifier for this rental unit.
          </p>
        </div>

        <div>
          <label
            htmlFor="bedrooms"
            className="mb-3 block text-sm font-medium"
          >
            Number of bedrooms
          </label>

          <select
            id="bedrooms"
            name="bedrooms"
            defaultValue={unit?.bedrooms ?? 1}
            className={fieldClass}
          >
            {Array.from(
              { length: 21 },
              (_, bedrooms) => (
                <option
                  key={bedrooms}
                  value={bedrooms}
                >
                  {bedrooms === 0
                    ? "Studio / Bedsitter"
                    : `${bedrooms} bedroom(s)`}
                </option>
              )
            )}
          </select>
        </div>

        <div>
          <label
            htmlFor="monthly_rent"
            className="mb-3 block text-sm font-medium"
          >
            Monthly rent (KES)
          </label>

          <input
            id="monthly_rent"
            name="monthly_rent"
            type="number"
            required
            min="0"
            max="999999999999.99"
            step="0.01"
            value={rent}
            onChange={event =>
              setRent(event.target.value)
            }
            placeholder="45000"
            className={fieldClass}
          />
        </div>

        <div>
          <label
            htmlFor="agent_id"
            className="mb-3 block text-sm font-medium"
          >
            Assigned property agent
          </label>

          <select
            id="agent_id"
            name="agent_id"
            defaultValue={unit?.agent_id ?? ""}
            className={fieldClass}
          >
            <option value="">
              Unassigned
            </option>

            {agents.map(agent => (
              <option
                key={agent.id}
                value={agent.id}
              >
                {agent.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-6">

          <Link
            href={
              selectedProperty
                ? `/dashboard/properties/${selectedProperty}`
                : "/dashboard/units"
            }
            className="text-sm text-gray-500"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={pending || !selectedProperty}
            className="flex items-center gap-4 rounded-full bg-[#101c18] px-6 py-4 text-sm font-semibold text-[#c9edb4] disabled:opacity-50"
          >
            {pending
              ? "Saving..."
              : editing
                ? "Save changes"
                : "Register rental unit"}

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

        <House
          size={38}
          strokeWidth={1.2}
          className="text-[#c9edb4]"
        />

        <p className="mt-6 text-xs uppercase tracking-widest text-[#c9edb4]">
          Rental intelligence
        </p>

        <h2 className="mt-4 font-serif text-4xl">
          Every space counts.
        </h2>

        <div className="mt-8 border-t border-white/15 pt-6">
          <p className="text-xs text-white/60">
            Monthly rental potential
          </p>

          <p className="mt-3 break-words text-2xl text-[#c9edb4]">
            {money(annualPotential / 12)}
          </p>
        </div>

        <div className="mt-6 border-t border-white/15 pt-6">
          <p className="text-xs text-white/60">
            Annual rental potential
          </p>

          <p className="mt-3 break-words text-2xl text-[#c9edb4]">
            {money(annualPotential)}
          </p>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-white/50">
          Potential income assumes twelve months
          of rent at the entered rate. It does not
          represent actual payments received.
        </p>

      </aside>
    </div>
  );
}
