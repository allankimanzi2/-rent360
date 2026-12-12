"use client";

import { useActionState, useState } from "react";
import { Wallet, Plus, Landmark } from "lucide-react";

import { createExpense } from "@/app/actions/operations";

import type {
  Expense,
  Repair,
  BankDebit,
  PropertyFinance,
} from "@/lib/services/operations";

import type {
  PropertySummary,
} from "@/lib/services/properties";

const field =
  "w-full rounded-xl border border-black/10 bg-[#fafaf7] px-4 py-3 text-sm";

const button =
  "inline-flex items-center gap-2 rounded-full bg-[#101c18] px-5 py-3 text-sm font-medium text-[#c9edb4] disabled:opacity-40";

const categories = [
  "plumbing",
  "electrical",
  "cleaning",
  "security",
  "painting",
  "structural",
  "utilities",
  "agent_commission",
  "insurance",
  "taxes",
  "other",
];

function money(value: string | number) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
  }).format(Number(value));
}

export default function ExpenseWorkspace({
  expenses,
  properties,
  repairs,
  debits,
  finance,
  today,
}: {
  expenses: Expense[];
  properties: PropertySummary[];
  repairs: Repair[];
  debits: BankDebit[];
  finance: PropertyFinance[];
  today: string;
}) {
  const [state, action, pending] = useActionState(
    createExpense,
    { error: null, message: null }
  );

  const [showForm, setShowForm] = useState(false);
  const [property, setProperty] = useState("");
  const [repairId, setRepairId] = useState("");
  const [debitId, setDebitId] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(today);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const availableRepairs = repairs.filter(
    repair =>
      repair.property_id === property &&
      repair.status !== "cancelled"
  );

  const filtered = expenses.filter(expense => {
    const term = search.trim().toLowerCase();

    return [
      expense.property_name,
      expense.description,
      expense.external_id ?? "",
      expense.category,
    ].some(value =>
      value.toLowerCase().includes(term)
    ) && (
      category === "all" ||
      expense.category === category
    );
  });

  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  const matched = expenses
    .filter(expense => expense.external_id !== null)
    .reduce(
      (sum, expense) => sum + Number(expense.amount),
      0
    );

  return (
    <div className="space-y-8">

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {[
          ["Expense records", expenses.length],
          ["Recorded expenses", money(total)],
          ["Bank-matched expenses", money(matched)],
          ["Unmatched expenses", money(total - matched)],
        ].map(([label, value], index) => (
          <article
            key={label}
            className={`rounded-2xl p-6 ${
              index === 1
                ? "bg-[#101c18] text-[#c9edb4]"
                : "bg-white"
            }`}
          >
            <p className="text-xs opacity-70">{label}</p>
            <p className="mt-4 break-words text-2xl font-semibold">
              {value}
            </p>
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
          {showForm ? "Close form" : "Record expense"}
        </button>

      </div>

      {showForm && (
        <form
          action={action}
          className="max-w-3xl space-y-5 rounded-3xl bg-white p-7"
        >

          <Wallet size={30} className="text-[#587866]" />

          <h2 className="font-serif text-3xl">
            Record an operating expense.
          </h2>

          <label className="block text-sm">
            Property development

            <select
              name="property_id"
              required
              value={property}
              onChange={e => {
                setProperty(e.target.value);
                setRepairId("");
              }}
              className={`${field} mt-2`}
            >
              <option value="">Select property</option>

              {properties.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

          </label>

          <label className="block text-sm">
            Associated repair (optional)

            <select
              name="repair_id"
              value={repairId}
              onChange={e => setRepairId(e.target.value)}
              className={`${field} mt-2`}
            >
              <option value="">No associated repair</option>

              {availableRepairs.map(repair => (
                <option key={repair.id} value={repair.id}>
                  {repair.unit_code} — {repair.description}
                </option>
              ))}
            </select>

          </label>

          <label className="block text-sm">
            Expense category

            <select
              name="category"
              required
              className={`${field} mt-2`}
            >
              {categories.map(item => (
                <option key={item} value={item}>
                  {item.replaceAll("_", " ")}
                </option>
              ))}
            </select>

          </label>

          <label className="block text-sm">
            Match bank debit (optional)

            <select
              name="bank_transaction_id"
              value={debitId}
              onChange={e => {
                const selected = debits.find(
                  item => item.id === e.target.value
                );

                setDebitId(e.target.value);

                if (selected) {
                  setAmount(selected.amount);
                  setDescription(selected.narration);
                }
              }}
              className={`${field} mt-2`}
            >
              <option value="">
                Record without bank matching
              </option>

              {debits.map(debit => (
                <option key={debit.id} value={debit.id}>
                  {debit.external_id} — {money(debit.amount)}
                  {" — "}{debit.narration}
                </option>
              ))}
            </select>

          </label>

          <label className="block text-sm">
            Description

            <textarea
              name="description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
              minLength={3}
              maxLength={2000}
              rows={3}
              className={`${field} mt-2`}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">

            <label className="block text-sm">
              Date incurred

              <input
                name="incurred_date"
                type="date"
                value={date}
                max={today}
                onChange={e => setDate(e.target.value)}
                required
                className={`${field} mt-2`}
              />
            </label>

            <label className="block text-sm">
              Amount (KES)

              <input
                name="amount"
                type="number"
                min="0.01"
                max="999999999999.99"
                step="0.01"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                required
                readOnly={Boolean(debitId)}
                className={`${field} mt-2`}
              />
            </label>

          </div>

          <p className="rounded-xl bg-[#f5f3ec] p-4 text-xs text-gray-600">
            Confirm the property and expense details before saving.
            Bank-matched expenses must equal the complete debit amount.
          </p>

          <button
            type="submit"
            disabled={pending}
            className={button}
          >
            {pending ? "Saving..." : "Save expense"}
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

      <section className="space-y-5">

        <h2 className="font-serif text-3xl">
          Expense history
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">

          <input
            type="search"
            aria-label="Search expenses"
            placeholder="Search expenses..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={field}
          />

          <select
            aria-label="Filter expense category"
            value={category}
            onChange={e => setCategory(e.target.value)}
            className={field}
          >
            <option value="all">All categories</option>

            {categories.map(item => (
              <option key={item} value={item}>
                {item.replaceAll("_", " ")}
              </option>
            ))}
          </select>

        </div>

        <div className="overflow-x-auto rounded-2xl bg-white p-5">

          <table className="w-full min-w-[850px] text-left text-sm">

            <thead>
              <tr className="border-b text-xs text-gray-500">
                {[
                  "Date",
                  "Property",
                  "Category",
                  "Description",
                  "Amount",
                  "Bank reference",
                ].map(label => (
                  <th key={label} className="py-4 pr-4">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>

              {filtered.map(expense => (
                <tr
                  key={expense.id}
                  className="border-b border-gray-100"
                >
                  <td className="py-5 pr-4">
                    {expense.incurred_date}
                  </td>

                  <td className="py-5 pr-4">
                    {expense.property_name}
                  </td>

                  <td className="py-5 pr-4 capitalize">
                    {expense.category.replaceAll("_", " ")}
                  </td>

                  <td className="py-5 pr-4">
                    {expense.description}
                  </td>

                  <td className="py-5 pr-4 font-semibold">
                    {money(expense.amount)}
                  </td>

                  <td className="py-5 pr-4 text-xs">
                    {expense.external_id ?? "Not matched"}
                  </td>
                </tr>
              ))}

            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="py-12 text-center text-sm text-gray-500">
              No expense records found.
            </p>
          )}

        </div>

      </section>

      <section className="space-y-5">

        <Landmark size={30} className="text-[#587866]" />

        <h2 className="font-serif text-3xl">
          Property financial performance
        </h2>

        <p className="text-xs text-gray-500">
          All recorded periods. Net collections subtract
          bank-matched expenses from reconciled rental income.
          These figures are not formal accounting profit.
        </p>

        <div className="overflow-x-auto rounded-2xl bg-white p-5">

          <table className="w-full min-w-[850px] text-left text-sm">

            <thead>
              <tr className="border-b text-xs text-gray-500">
                {[
                  "Property",
                  "Reconciled rent",
                  "Recorded expenses",
                  "Bank-matched expenses",
                  "Net collections",
                ].map(label => (
                  <th key={label} className="py-4 pr-4">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {finance.map(item => (
                <tr
                  key={item.id}
                  className="border-b border-gray-100"
                >
                  <td className="py-5 pr-4 font-medium">
                    {item.name}
                  </td>

                  <td className="py-5 pr-4">
                    {money(item.collected)}
                  </td>

                  <td className="py-5 pr-4">
                    {money(item.expenses)}
                  </td>

                  <td className="py-5 pr-4">
                    {money(item.matched_expenses)}
                  </td>

                  <td className={`py-5 font-semibold ${
                    Number(item.net) >= 0
                      ? "text-[#36513e]"
                      : "text-red-700"
                  }`}>
                    {money(item.net)}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>

        </div>

      </section>

    </div>
  );
}
