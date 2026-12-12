"use client";

import { useActionState, useState } from "react";

import {
  Receipt,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import {
  generateInvoices,
} from "@/app/actions/invoices";

export default function InvoiceGenerator({
  currentMonth,
}: {
  currentMonth: string;
}) {
  const [month, setMonth] = useState(currentMonth);

  const [state, action, pending] = useActionState(
    generateInvoices,
    {
      error: null,
      message: null,
      generated: 0,
      existing: 0,
      partial: 0,
    }
  );

  return (
    <section className="rounded-3xl bg-[#101c18] p-6 text-white md:p-8">

      <Receipt
        size={32}
        strokeWidth={1.3}
        className="text-[#c9edb4]"
      />

      <p className="mt-5 text-xs uppercase tracking-widest text-[#c9edb4]">
        Monthly billing operations
      </p>

      <h2 className="mt-3 font-serif text-4xl">
        A new billing cycle.
      </h2>

      <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/60">
        Generate rental invoices from eligible tenancy
        agreements. Existing invoices will not be
        duplicated or overwritten.
      </p>

      <form
        action={action}
        className="mt-7 flex flex-wrap items-end gap-4"
      >
        <div className="min-w-0 flex-1 sm:max-w-xs">

          <label
            htmlFor="month"
            className="mb-3 block text-xs text-white/70"
          >
            Billing month
          </label>

          <input
            id="month"
            name="month"
            type="month"
            required
            min="1900-01"
            max={currentMonth}
            value={month}
            onChange={event =>
              setMonth(event.target.value)
            }
            className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-4 text-sm text-white [color-scheme:dark]"
          />

        </div>

        <button
          type="submit"
          disabled={pending || !month}
          className="flex items-center justify-center gap-3 rounded-full bg-[#c9edb4] px-6 py-4 text-sm font-semibold text-[#101c18] disabled:opacity-50"
        >
          {pending
            ? <LoaderCircle
                size={18}
                className="animate-spin"
              />
            : <Receipt size={18} />}

          {pending
            ? "Generating..."
            : "Generate invoices"}
        </button>

      </form>

      <p className="mt-4 text-xs text-white/50">
        Full-month leases only. Due date: 5th of
        the selected month.
      </p>

      {state.error && (
        <div
          role="alert"
          className="mt-6 flex items-center gap-3 rounded-xl bg-red-100 p-4 text-sm text-red-800"
        >
          <AlertCircle size={18} />
          {state.error}
        </div>
      )}

      {state.message && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-white/15 bg-white/5 p-5"
        >

          <div className="flex items-center gap-3 text-sm text-[#c9edb4]">
            <CheckCircle size={19} />
            {state.message}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">

            {[
              ["New invoices", state.generated],
              ["Existing invoices skipped", state.existing],
              ["Partial leases skipped", state.partial],
            ].map(([label, value]) => (
              <div key={label}>

                <p className="text-xs text-white/50">
                  {label}
                </p>

                <p className="mt-2 text-2xl font-semibold">
                  {value}
                </p>

              </div>
            ))}

          </div>

        </div>
      )}

    </section>
  );
}
