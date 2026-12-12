"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import {
  createProperty,
  updateProperty,
} from "@/app/actions/properties";

import type {
  PropertySummary,
} from "@/lib/services/properties";

export default function PropertyForm({
  property,
}: {
  property?: PropertySummary;
}) {
  const editing = Boolean(property);

  const action = property
    ? updateProperty.bind(null, property.id)
    : createProperty;

  const [state, formAction, pending] = useActionState(
    action,
    { error: null }
  );

  const fieldClass =
    "w-full rounded-xl border border-black/10 bg-[#fafaf7] px-4 py-4 text-sm text-[#101c18] focus:border-[#587866]";

  return (
    <form
      action={formAction}
      className="max-w-3xl space-y-7 rounded-3xl bg-white p-6 md:p-9"
    >
      <div className="border-b border-black/10 pb-6">
        <p className="text-xs uppercase tracking-widest text-gray-500">
          Development profile
        </p>

        <h2 className="mt-3 font-serif text-3xl">
          Property information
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
          htmlFor="name"
          className="mb-3 block text-sm font-medium"
        >
          Property name
        </label>

        <input
          id="name"
          name="name"
          required
          minLength={2}
          maxLength={150}
          defaultValue={property?.name ?? ""}
          placeholder="e.g. Kimesh Heights"
          className={fieldClass}
        />
      </div>

      <div>
        <label
          htmlFor="location"
          className="mb-3 block text-sm font-medium"
        >
          Location
        </label>

        <input
          id="location"
          name="location"
          required
          minLength={2}
          maxLength={200}
          defaultValue={property?.location ?? ""}
          placeholder="e.g. Nairobi, Kenya"
          className={fieldClass}
        />
      </div>

      <div>
        <label
          htmlFor="kind"
          className="mb-3 block text-sm font-medium"
        >
          Property type
        </label>

        <select
          id="kind"
          name="kind"
          defaultValue={property?.kind ?? "apartment"}
          className={fieldClass}
        >
          <option value="apartment">Apartment</option>
          <option value="plot">Plot</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="ownership"
          className="mb-3 block text-sm font-medium"
        >
          Ownership structure
        </label>

        <select
          id="ownership"
          name="ownership"
          defaultValue={
            property?.ownership ?? "selected_units"
          }
          className={fieldClass}
        >
          <option value="whole">
            Entire development
          </option>

          <option value="selected_units">
            Selected rental units
          </option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-6">

        <Link
          href={
            property
              ? `/dashboard/properties/${property.id}`
              : "/dashboard/properties"
          }
          className="text-sm text-gray-500 hover:text-[#101c18]"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-4 rounded-full bg-[#101c18] px-6 py-4 text-sm font-semibold text-[#c9edb4] disabled:opacity-50"
        >
          {pending
            ? "Saving..."
            : editing
              ? "Save changes"
              : "Register property"}

          {pending
            ? <LoaderCircle size={18} className="animate-spin" />
            : <ArrowUpRight size={18} />}
        </button>

      </div>
    </form>
  );
}
