"use client";

import { useActionState, useState } from "react";

import {
  ArrowLeftRight,
  Landmark,
  Receipt,
  LoaderCircle,
} from "lucide-react";

import {
  allocatePayment,
} from "@/app/actions/reconciliation";

import type {
  Deposit,
  ReconInvoice,
  Allocation,
} from "@/lib/services/reconciliation";

const fieldClass =
  "w-full rounded-xl border border-black/10 bg-[#fafaf7] px-4 py-4 text-sm";

function money(value: string | number) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
  }).format(Number(value));
}

function cents(value: string) {
  const [whole, fraction = ""] = value.split(".");

  return BigInt(whole) * BigInt(100)
    + BigInt(fraction.padEnd(2, "0"));
}

function total(values: string[]) {
  return Number(
    values.reduce(
      (sum, value) => sum + cents(value),
      BigInt(0)
    )
  ) / 100;
}

export default function ReconciliationWorkspace({
  deposits,
  invoices,
  allocations,
}: {
  deposits: Deposit[];
  invoices: ReconInvoice[];
  allocations: Allocation[];
}) {
  const [depositId, setDepositId] = useState("");
  const [invoiceId, setInvoiceId] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [period, setPeriod] = useState("all");

  const [state, action, pending] = useActionState(
    allocatePayment,
    { error: null, message: null }
  );

  const availableDeposits = deposits.filter(
    deposit => Number(deposit.available) > 0
  );

  const outstandingInvoices = invoices.filter(
    invoice => Number(invoice.outstanding) > 0
  );

  const selectedDeposit = deposits.find(
    deposit => deposit.id === depositId
  );

  const selectedInvoice = invoices.find(
    invoice => invoice.id === invoiceId
  );

  const maximum = Math.min(
    Number(selectedDeposit?.available ?? 0),
    Number(selectedInvoice?.outstanding ?? 0)
  );

  const valid =
    Boolean(selectedDeposit && selectedInvoice)
    && /^\d{1,12}(\.\d{1,2})?$/.test(amount)
    && Number(amount) > 0
    && Number(amount) <= maximum;

  const periods = Array.from(
    new Set(
      invoices.map(invoice =>
        invoice.period.slice(0, 7)
      )
    )
  ).sort().reverse();

  const filtered = invoices.filter(
    invoice =>
      period === "all" ||
      invoice.period.slice(0, 7) === period
  );

  const billed = total(
    filtered.map(invoice => invoice.amount)
  );

  const paid = total(
    filtered.map(invoice => invoice.paid)
  );

  const outstanding = total(
    filtered.map(invoice => invoice.outstanding)
  );

  const overdue = total(
    filtered
      .filter(invoice => invoice.past_due)
      .map(invoice => invoice.outstanding)
  );

  const unallocated = total(
    deposits.map(deposit => deposit.available)
  );

  const collectionRate =
    billed > 0 ? paid / billed * 100 : 0;

  return (
    <div className="space-y-8">

      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-gray-500">
          Reconciled rental obligations
        </p>

        <select
          aria-label="Reporting period"
          value={period}
          onChange={e => setPeriod(e.target.value)}
          className="rounded-xl bg-white px-4 py-3 text-sm"
        >
          <option value="all">All billing periods</option>

          {periods.map(value => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[
          ["Total billed", money(billed)],
          ["Reconciled rent", money(paid)],
          ["Outstanding", money(outstanding)],
          ["Past-due balance in Rent360", money(overdue)],
          ["Unallocated credits (all periods)", money(unallocated)],
          ["Collection rate", `${collectionRate.toFixed(2)}%`],
        ].map(([label, value], index) => (
          <article
            key={label}
            className={`rounded-2xl p-6 ${
              index === 1
                ? "bg-[#101c18] text-[#c9edb4]"
                : "bg-white"
            }`}
          >
            <p className="text-xs opacity-70">
              {label}
            </p>

            <p className="mt-4 break-words text-2xl font-semibold">
              {value}
            </p>
          </article>
        ))}
      </section>

      <div className="rounded-2xl bg-white p-5">
        <div className="flex justify-between text-sm">
          <span>Rental collection progress</span>
          <span>{collectionRate.toFixed(2)}%</span>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#edf0e9]">
          <div
            className="h-full rounded-full bg-[#587866] transition-all"
            style={{
              width: `${Math.min(100, collectionRate)}%`,
            }}
          />
        </div>

        <p className="mt-3 text-xs text-gray-500">
          Based on recorded allocations, not independently
          verified bank balances or complete payment history.
        </p>
      </div>

      <section className="grid items-start gap-6 xl:grid-cols-[1fr_300px]">

        <form
          action={action}
          className="space-y-6 rounded-3xl bg-white p-6 md:p-8"
        >
          <ArrowLeftRight
            size={30}
            className="text-[#587866]"
          />

          <h2 className="font-serif text-3xl">
            Allocate a payment.
          </h2>

          <p className="text-sm text-gray-500">
            Select a credit transaction and apply it
            to a rental invoice.
          </p>

          {state.error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-4 text-sm text-red-800"
            >
              {state.error}
            </p>
          )}

          {state.message && (
            <p
              role="status"
              className="rounded-xl bg-[#e5eddf] p-4 text-sm text-[#36513e]"
            >
              {state.message}
            </p>
          )}

          <div>
            <label
              htmlFor="transaction_id"
              className="mb-3 block text-sm font-medium"
            >
              Available bank deposit
            </label>

            <select
              id="transaction_id"
              name="transaction_id"
              required
              value={depositId}
              onChange={e => {
                setDepositId(e.target.value);
                setAmount("");
              }}
              className={fieldClass}
            >
              <option value="">Select a deposit</option>

              {availableDeposits.map(deposit => (
                <option
                  key={deposit.id}
                  value={deposit.id}
                >
                  {deposit.external_id}
                  {" — "}
                  {money(deposit.available)}
                  {" available"}
                </option>
              ))}
            </select>

            {selectedDeposit && (
              <p className="mt-3 text-xs text-gray-500">
                {selectedDeposit.posted_date}
                {" · "}
                {selectedDeposit.narration}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="invoice_id"
              className="mb-3 block text-sm font-medium"
            >
              Outstanding rental invoice
            </label>

            <select
              id="invoice_id"
              name="invoice_id"
              required
              value={invoiceId}
              onChange={e => {
                setInvoiceId(e.target.value);
                setAmount("");
              }}
              className={fieldClass}
            >
              <option value="">Select an invoice</option>

              {outstandingInvoices.map(invoice => (
                <option
                  key={invoice.id}
                  value={invoice.id}
                >
                  INV-{invoice.id}
                  {" — "}
                  {invoice.tenant_name}
                  {" / "}
                  {invoice.unit_code}
                  {" / "}
                  {invoice.period.slice(0, 7)}
                  {" — "}
                  {money(invoice.outstanding)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="amount"
              className="mb-3 block text-sm font-medium"
            >
              Allocation amount (KES)
            </label>

            <input
              id="amount"
              name="amount"
              type="number"
              min="0.01"
              max={maximum}
              step="0.01"
              required
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className={fieldClass}
            />

            <button
              type="button"
              disabled={maximum <= 0}
              onClick={() =>
                setAmount(maximum.toFixed(2))
              }
              className="mt-3 text-xs text-[#36513e] underline disabled:opacity-40"
            >
              Allocate maximum available amount
            </button>
          </div>

          <div>
            <label
              htmlFor="note"
              className="mb-3 block text-sm font-medium"
            >
              Allocation note (optional)
            </label>

            <textarea
              id="note"
              name="note"
              rows={3}
              maxLength={500}
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="e.g. December rent received through agent"
              className={fieldClass}
            />
          </div>

          <p className="rounded-xl bg-[#f5f3ec] p-4 text-xs text-gray-600">
            Confirm that the deposit belongs to this
            invoice before allocating. Allocation reversal
            is not yet available in this version.
          </p>

          <button
            type="submit"
            disabled={pending || !valid}
            className="inline-flex items-center gap-3 rounded-full bg-[#101c18] px-6 py-4 text-sm font-semibold text-[#c9edb4] disabled:opacity-40"
          >
            {pending
              ? <LoaderCircle size={18} className="animate-spin" />
              : <ArrowLeftRight size={18} />}

            {pending
              ? "Allocating..."
              : "Confirm payment allocation"}
          </button>

        </form>

        <aside className="rounded-3xl bg-[#101c18] p-7 text-white">

          <Landmark
            size={36}
            className="text-[#c9edb4]"
          />

          <h2 className="mt-6 font-serif text-4xl">
            Follow the money.
          </h2>

          {[
            [
              "Available deposit",
              Number(selectedDeposit?.available ?? 0),
            ],
            [
              "Invoice outstanding",
              Number(selectedInvoice?.outstanding ?? 0),
            ],
            [
              "Maximum allocation",
              maximum,
            ],
          ].map(([label, value]) => (
            <div
              key={label}
              className="mt-6 border-t border-white/15 pt-5"
            >
              <p className="text-xs text-white/60">
                {label}
              </p>

              <p className="mt-2 break-words text-xl text-[#c9edb4]">
                {money(value)}
              </p>
            </div>
          ))}

        </aside>
      </section>

      <section className="space-y-5">

        <h2 className="font-serif text-3xl">
          Rental balances
        </h2>

        <div className="overflow-x-auto rounded-2xl bg-white p-5">
          <table className="w-full min-w-[850px] text-left text-sm">

            <thead>
              <tr className="border-b text-xs text-gray-500">
                {[
                  "Invoice",
                  "Tenant / Unit",
                  "Period",
                  "Billed",
                  "Paid",
                  "Outstanding",
                  "Status",
                ].map(label => (
                  <th key={label} className="py-4 pr-4">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filtered.map(invoice => {
                const status =
                  Number(invoice.outstanding) === 0
                    ? "Paid"
                    : Number(invoice.paid) > 0
                      ? "Partial"
                      : "Unallocated";

                return (
                  <tr
                    key={invoice.id}
                    className="border-b border-gray-100"
                  >
                    <td className="py-5 pr-4">
                      INV-{invoice.id}
                    </td>

                    <td className="py-5 pr-4">
                      {invoice.tenant_name}
                      <p className="mt-1 text-xs text-gray-500">
                        {invoice.unit_code}
                      </p>
                    </td>

                    <td className="py-5 pr-4">
                      {invoice.period.slice(0, 7)}
                    </td>

                    <td className="py-5 pr-4">
                      {money(invoice.amount)}
                    </td>

                    <td className="py-5 pr-4 text-[#36513e]">
                      {money(invoice.paid)}
                    </td>

                    <td className="py-5 pr-4">
                      {money(invoice.outstanding)}
                    </td>

                    <td className="py-5 pr-4">
                      <span className={`rounded-full px-3 py-2 text-xs ${
                        status === "Paid"
                          ? "bg-[#e5eddf] text-[#36513e]"
                          : "bg-amber-50 text-amber-800"
                      }`}>
                        {status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="py-10 text-center text-sm text-gray-500">
              No invoices found for this period.
            </p>
          )}
        </div>
      </section>

      <section className="space-y-5">

        <h2 className="font-serif text-3xl">
          Allocation history
        </h2>

        <p className="text-xs text-gray-500">
          Latest 1,000 recorded allocations.
        </p>

        <div className="space-y-3">

          {allocations.map(item => (
            <article
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5"
            >
              <div className="flex items-center gap-4">
                <Receipt
                  size={22}
                  className="text-[#587866]"
                />

                <div>
                  <p className="text-sm font-semibold">
                    {item.external_id}
                    {" → INV-"}
                    {item.invoice_id}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {item.tenant_name}
                    {item.note ? ` · ${item.note}` : ""}
                  </p>
                </div>
              </div>

              <p className="font-semibold text-[#36513e]">
                {money(item.amount)}
              </p>
            </article>
          ))}

          {allocations.length === 0 && (
            <p className="rounded-2xl bg-white p-8 text-sm text-gray-500">
              No payment allocations recorded yet.
            </p>
          )}

        </div>
      </section>

    </div>
  );
}
