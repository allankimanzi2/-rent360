"use client";

import { useActionState, useState } from "react";

import {
  Landmark,
  Plus,
  Upload,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  LoaderCircle,
} from "lucide-react";

import {
  createBankAccount,
  importBankStatement,
} from "@/app/actions/banking";

import type {
  BankAccount,
  BankTransaction,
} from "@/lib/services/banking";

const initialState = {
  error: null,
  message: null,
  imported: 0,
  duplicates: 0,
};

const fieldClass =
  "w-full rounded-xl border border-black/10 bg-[#fafaf7] px-4 py-3 text-sm text-[#101c18]";

const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#101c18] px-5 py-3 text-sm font-medium text-[#c9edb4] disabled:opacity-50";

function money(value: string | number) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 2,
  }).format(Number(value));
}

export default function BankingWorkspace({
  accounts,
  transactions,
}: {
  accounts: BankAccount[];
  transactions: BankTransaction[];
}) {
  const [showAccount, setShowAccount] = useState(false);
  const [search, setSearch] = useState("");
  const [direction, setDirection] = useState("all");
  const [accountFilter, setAccountFilter] = useState("all");

  const [accountState, accountAction, accountPending] =
    useActionState(createBankAccount, initialState);

  const [importState, importAction, importPending] =
    useActionState(importBankStatement, initialState);

  const credits = accounts.reduce(
    (sum, account) => sum + Number(account.credits),
    0
  );

  const debits = accounts.reduce(
    (sum, account) => sum + Number(account.debits),
    0
  );

  const filtered = transactions.filter(transaction => {
    const term = search.trim().toLowerCase();

    const matches = [
      transaction.external_id,
      transaction.narration,
      transaction.bank_name,
      transaction.account_label,
      transaction.posted_date,
    ].some(value =>
      value.toLowerCase().includes(term)
    );

    return matches &&
      (
        accountFilter === "all" ||
        transaction.account_id === accountFilter
      ) &&
      (
        direction === "all" ||
        (
          direction === "credit" &&
          Number(transaction.amount) > 0
        ) ||
        (
          direction === "debit" &&
          Number(transaction.amount) < 0
        )
      );
  });

  return (
    <div className="space-y-8">

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Bank accounts", accounts.length],
          ["Imported credits", money(credits)],
          ["Imported debits", money(debits)],
          ["Net imported movement", money(credits - debits)],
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

      <p className="text-xs text-gray-500">
        Imported statement totals are not verified bank
        balances or confirmed rental collections.
      </p>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-serif text-3xl">
          Your bank accounts
        </h2>

        <button
          type="button"
          onClick={() => setShowAccount(!showAccount)}
          className={buttonClass}
        >
          <Plus size={18} />
          {showAccount ? "Close form" : "Add bank account"}
        </button>
      </div>

      {showAccount && (
        <form
          action={accountAction}
          className="max-w-2xl space-y-5 rounded-3xl bg-white p-7"
        >
          <h3 className="font-serif text-3xl">
            Register bank account
          </h3>

          <div>
            <label htmlFor="bank_name" className="mb-2 block text-sm">
              Bank name
            </label>

            <input
              id="bank_name"
              name="bank_name"
              defaultValue="Bank of Africa"
              required
              maxLength={100}
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="label" className="mb-2 block text-sm">
              Account label
            </label>

            <input
              id="label"
              name="label"
              placeholder="Main rental collections"
              required
              maxLength={100}
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="last_four" className="mb-2 block text-sm">
              Last four account digits
            </label>

            <input
              id="last_four"
              name="last_four"
              inputMode="numeric"
              pattern="[0-9]{4}"
              maxLength={4}
              required
              className={fieldClass}
            />
          </div>

          <button
            type="submit"
            disabled={accountPending}
            className={buttonClass}
          >
            {accountPending ? "Saving..." : "Register account"}
          </button>
        </form>
      )}

      {accountState.error && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">
          {accountState.error}
        </p>
      )}

      {accountState.message && (
        <p role="status" className="rounded-xl bg-[#e5eddf] p-4 text-sm text-[#36513e]">
          {accountState.message}
        </p>
      )}

      <section className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">

        {accounts.map(account => (
          <article
            key={account.id}
            className="rounded-3xl bg-[#101c18] p-7 text-white"
          >
            <Landmark
              size={30}
              className="text-[#c9edb4]"
            />

            <h3 className="mt-6 font-serif text-3xl">
              {account.bank_name}
            </h3>

            <p className="mt-2 text-sm text-white/60">
              {account.label}
            </p>

            <p className="mt-5 tracking-widest">
              •••• •••• {account.last_four ?? "••••"}
            </p>

            <div className="mt-6 border-t border-white/15 pt-5">
              <p className="text-xs text-white/60">
                Imported credits
              </p>

              <p className="mt-2 break-words text-2xl text-[#c9edb4]">
                {money(account.credits)}
              </p>
            </div>

            <div className="mt-5 flex justify-between text-xs text-white/60">
              <span>{account.transaction_count} transactions</span>
              <span>KES account</span>
            </div>
          </article>
        ))}

        {accounts.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-sm text-gray-500">
            Register your first bank account to begin.
          </div>
        )}

      </section>

      <section className="rounded-3xl bg-white p-7">

        <Upload size={30} className="text-[#587866]" />

        <h2 className="mt-4 font-serif text-3xl">
          Import a bank statement.
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-gray-500">
          Upload a standardized CSV statement.
          Identical duplicate transactions are skipped.
          Conflicting transaction references are rejected.
        </p>

        <form
          action={importAction}
          className="mt-7 space-y-5"
        >
          <div>
            <label htmlFor="account_id" className="mb-2 block text-sm">
              Destination bank account
            </label>

            <select
              id="account_id"
              name="account_id"
              required
              className={fieldClass}
            >
              <option value="">Select bank account</option>

              {accounts.map(account => (
                <option key={account.id} value={account.id}>
                  {account.bank_name} — {account.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="statement" className="mb-2 block text-sm">
              Statement file
            </label>

            <input
              id="statement"
              name="statement"
              type="file"
              accept=".csv,text/csv"
              required
              className={fieldClass}
            />

            <p className="mt-2 text-xs text-gray-500">
              CSV only. Maximum 500 KB and 5,000 records.
            </p>
          </div>

          <button
            type="submit"
            disabled={importPending || accounts.length === 0}
            className={buttonClass}
          >
            {importPending
              ? <LoaderCircle size={18} className="animate-spin" />
              : <Upload size={18} />}

            {importPending ? "Importing..." : "Import transactions"}
          </button>
        </form>

        {importState.error && (
          <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">
            {importState.error}
          </p>
        )}

        {importState.message && (
          <div role="status" className="mt-5 rounded-xl bg-[#e5eddf] p-5 text-[#36513e]">

            <p className="text-sm font-semibold">
              {importState.message}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4">

              <div>
                <p className="text-xs">New transactions</p>
                <p className="mt-2 text-3xl">
                  {importState.imported}
                </p>
              </div>

              <div>
                <p className="text-xs">Duplicates skipped</p>
                <p className="mt-2 text-3xl">
                  {importState.duplicates}
                </p>
              </div>

            </div>
          </div>
        )}

      </section>

      <section className="space-y-5">

        <h2 className="font-serif text-3xl">
          Transaction history
        </h2>

        <div className="grid gap-3 md:grid-cols-3">

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-3.5 text-gray-400"
            />

            <input
              type="search"
              aria-label="Search transactions"
              placeholder="Search transactions..."
              value={search}
              onChange={event => setSearch(event.target.value)}
              className="w-full rounded-xl border border-black/10 bg-white py-3 pl-10 pr-3 text-sm"
            />
          </div>

          <select
            aria-label="Filter bank account"
            value={accountFilter}
            onChange={event => setAccountFilter(event.target.value)}
            className={fieldClass}
          >
            <option value="all">All accounts</option>

            {accounts.map(account => (
              <option key={account.id} value={account.id}>
                {account.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter transaction type"
            value={direction}
            onChange={event => setDirection(event.target.value)}
            className={fieldClass}
          >
            <option value="all">All transactions</option>
            <option value="credit">Credits</option>
            <option value="debit">Debits</option>
          </select>

        </div>

        <p className="text-xs text-gray-500">
          Showing {filtered.length} of {transactions.length}
          {" "}loaded transactions. Latest 1,000 records.
        </p>

        <div className="overflow-x-auto rounded-2xl bg-white p-5">

          <table className="w-full min-w-[850px] text-left text-sm">

            <thead>
              <tr className="border-b border-gray-200 text-xs text-gray-500">
                <th className="py-4 pr-4">Date</th>
                <th className="py-4 pr-4">Reference</th>
                <th className="py-4 pr-4">Account</th>
                <th className="py-4 pr-4">Narration</th>
                <th className="py-4 text-right">Amount</th>
              </tr>
            </thead>

            <tbody>

              {filtered.map(transaction => (
                <tr
                  key={transaction.id}
                  className="border-b border-gray-100 hover:bg-[#f5f3ec]"
                >
                  <td className="py-5 pr-4">
                    {transaction.posted_date}
                  </td>

                  <td className="py-5 pr-4 font-medium">
                    {transaction.external_id}
                  </td>

                  <td className="py-5 pr-4">
                    {transaction.account_label}
                  </td>

                  <td className="max-w-sm break-words py-5 pr-4">
                    {transaction.narration}
                  </td>

                  <td className="py-5 text-right">

                    <span className={`inline-flex items-center gap-2 font-semibold ${
                      Number(transaction.amount) > 0
                        ? "text-[#36513e]"
                        : "text-[#956046]"
                    }`}>
                      {Number(transaction.amount) > 0
                        ? <ArrowDownLeft size={16} />
                        : <ArrowUpRight size={16} />}

                      {money(transaction.amount)}
                    </span>

                  </td>
                </tr>
              ))}

            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="py-14 text-center">
              <Landmark
                size={32}
                className="mx-auto text-gray-400"
              />

              <h3 className="mt-4 font-serif text-3xl">
                No transactions found.
              </h3>

              <p className="mt-3 text-sm text-gray-500">
                Import a statement or change your filters.
              </p>
            </div>
          )}

        </div>
      </section>
    </div>
  );
}
