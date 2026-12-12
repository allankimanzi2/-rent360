"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Search,
  Receipt,
} from "lucide-react";

import type {
  Invoice,
} from "@/lib/services/invoices";

export default function InvoiceDirectory({
  invoices,
  currentMonth,
}: {
  invoices: Invoice[];
  currentMonth: string;
}) {
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState(currentMonth);
  const [status, setStatus] = useState("all");

  const months = Array.from(
    new Set([
      currentMonth,
      ...invoices.map(invoice =>
        invoice.period.slice(0, 7)
      ),
    ])
  ).sort().reverse();

  const periodInvoices = invoices.filter(invoice =>
    month === "all" ||
    invoice.period.slice(0, 7) === month
  );

  const pastDue = periodInvoices.filter(
    invoice => invoice.status === "past_due"
  );

  const billed = periodInvoices.reduce(
    (sum, invoice) =>
      sum + Number(invoice.amount),
    0
  );

  const pastDueAmount = pastDue.reduce(
    (sum, invoice) =>
      sum + Number(invoice.amount),
    0
  );

  const money = (value: string | number) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      maximumFractionDigits: 2,
    }).format(Number(value));

  const filtered = periodInvoices.filter(invoice => {
    const term = search.trim().toLowerCase();

    const matches = [
      invoice.invoice_number,
      invoice.tenant_name,
      invoice.property_name,
      invoice.unit_code,
      invoice.payment_reference,
    ].some(value =>
      value.toLowerCase().includes(term)
    );

    return matches && (
      status === "all" ||
      invoice.status === status
    );
  });

  const metrics = [
    {
      label: "Invoices issued",
      value: periodInvoices.length,
    },
    {
      label: "Total billed",
      value: money(billed),
    },
    {
      label: "Invoices past due date",
      value: pastDue.length,
    },
    {
      label: "Past-due billed amount",
      value: money(pastDueAmount),
    },
  ];

  const fieldClass =
    "rounded-xl border border-black/10 bg-white px-4 py-3 text-sm";

  return (
    <section className="space-y-7">

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {metrics.map((metric, index) => (
          <article
            key={metric.label}
            className={`rounded-2xl p-6 ${
              index === 1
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

      </div>

      <div className="rounded-xl border border-[#d8e4d3] bg-[#e5eddf] p-4 text-xs leading-relaxed text-[#36513e]">
      This directory displays original billed amounts.
Visit the reconciliation workspace to review
allocated payments and remaining balances.
<Link
  href="/dashboard/reconciliation"
  className="ml-2 font-semibold underline"
>
  View payment balances
</Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="font-serif text-3xl">
            Rental invoices
          </h2>

          <p className="mt-2 text-xs text-gray-500">
            Review issued rental obligations.
          </p>

        </div>

      </div>

      <div className="grid gap-3 md:grid-cols-3">

        <div className="relative">

          <Search
            size={18}
            className="absolute left-4 top-3.5 text-gray-400"
          />

          <input
            type="search"
            aria-label="Search invoices"
            placeholder="Search invoices..."
            value={search}
            onChange={event =>
              setSearch(event.target.value)
            }
            className="w-full rounded-xl border border-black/10 bg-white py-3 pl-11 pr-4 text-sm"
          />

        </div>

        <select
          aria-label="Billing period"
          value={month}
          onChange={event =>
            setMonth(event.target.value)
          }
          className={fieldClass}
        >
          <option value="all">All billing periods</option>

          {months.map(value => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}

        </select>

        <select
          aria-label="Invoice status"
          value={status}
          onChange={event =>
            setStatus(event.target.value)
          }
          className={fieldClass}
        >
          <option value="all">All statuses</option>
          <option value="issued">Issued</option>
          <option value="past_due">Past due date</option>
        </select>

      </div>

      <p
        aria-live="polite"
        className="text-xs text-gray-500"
      >
        Showing {filtered.length} of
        {" "}{periodInvoices.length} invoices
      </p>

      <div className="overflow-x-auto rounded-2xl bg-white p-5">

        <table className="w-full min-w-[1050px] text-left text-sm">

          <thead>
            <tr className="border-b border-gray-200 text-xs text-gray-500">
              <th className="py-4 pr-4">Invoice</th>
              <th className="py-4 pr-4">Tenant</th>
              <th className="py-4 pr-4">Property / Unit</th>
              <th className="py-4 pr-4">Period</th>
              <th className="py-4 pr-4">Due date</th>
              <th className="py-4 pr-4">Amount</th>
              <th className="py-4 pr-4">Status</th>
            </tr>
          </thead>

          <tbody>

            {filtered.map(invoice => (
              <tr
                key={invoice.id}
                className="border-b border-gray-100 hover:bg-[#f5f3ec]"
              >

                <td className="py-5 pr-4">

                  <p className="font-semibold">
                    {invoice.invoice_number}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {invoice.payment_reference}
                  </p>

                </td>

                <td className="py-5 pr-4 font-medium">
                  {invoice.tenant_name}
                </td>

                <td className="py-5 pr-4">

                  <p>{invoice.property_name}</p>

                  <p className="mt-1 text-xs text-gray-500">
                    {invoice.unit_code}
                  </p>

                </td>

                <td className="py-5 pr-4">
                  {invoice.period.slice(0, 7)}
                </td>

                <td className="py-5 pr-4">
                  {invoice.due_date}
                </td>

                <td className="py-5 pr-4 font-semibold text-[#36513e]">
                  {money(invoice.amount)}
                </td>

                <td className="py-5 pr-4">

                  <span className={`inline-flex rounded-full px-3 py-1.5 text-xs ${
                    invoice.status === "past_due"
                      ? "bg-amber-50 text-amber-800"
                      : "bg-[#e5eddf] text-[#36513e]"
                  }`}>
                    {invoice.status === "past_due"
                      ? "Past due date"
                      : "Issued"}
                  </span>

                </td>

              </tr>
            ))}

          </tbody>

        </table>

        {filtered.length === 0 && (
          <div className="py-14 text-center">

            <Receipt
              size={35}
              className="mx-auto text-gray-400"
            />

            <h3 className="mt-5 font-serif text-3xl">
              No invoices found.
            </h3>

            <p className="mt-3 text-sm text-gray-500">
              Generate invoices or change your filters.
            </p>

            <Link
              href="/dashboard/leases"
              className="mt-5 inline-block text-sm text-[#36513e] underline"
            >
              Review lease agreements
            </Link>

          </div>
        )}

      </div>

    </section>
  );
}
