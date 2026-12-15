import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import ExpenseWorkspace
  from "@/components/dashboard/ExpenseWorkspace";

import { getProperties } from "@/lib/services/properties";

import {
  getExpenses,
  getRepairs,
  getAvailableDebits,
  getPropertyFinance,
} from "@/lib/services/operations";

async function Content() {
  await connection();

  const [
    expenses,
    properties,
    repairs,
    debits,
    finance,
  ] = await Promise.all([
    getExpenses(),
    getProperties(),
    getRepairs(),
    getAvailableDebits(),
    getPropertyFinance(),
  ]);

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const today = [
    parts.find(p => p.type === "year")?.value,
    parts.find(p => p.type === "month")?.value,
    parts.find(p => p.type === "day")?.value,
  ].join("-");

  return (
    <ExpenseWorkspace
      expenses={expenses}
      properties={properties}
      repairs={repairs}
      debits={debits}
      finance={finance}
      today={today}
    />
  );
}

export default function Page() {
  return (
    <main>

      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          Financial management / Expenses
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Understand every cost.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Record operating expenses and understand
          your property financial performance.
        </p>
      </div>

      <Suspense fallback={<p>Loading expenses...</p>}>
        <Content />
      </Suspense>
      <Link
  href="/dashboard/expenses/corrections"
  className="mb-6 flex items-center justify-between gap-4 rounded-2xl bg-[#101c18] p-6 text-[#c9edb4] transition-colors hover:bg-[#192a23]"
>
  <div>
    <p className="text-xs uppercase tracking-widest opacity-70">
      Financial governance
    </p>

    <h2 className="mt-2 font-serif text-3xl">
      Expense corrections
    </h2>

    <p className="mt-2 text-sm opacity-70">
      Review expenditure history and correct
      inaccurate financial records.
    </p>
  </div>

  <span className="text-2xl">↗</span>
</Link>
    </main>
  );
}
