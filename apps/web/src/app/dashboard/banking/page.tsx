import { Suspense } from "react";

import BankingWorkspace from "@/components/dashboard/BankingWorkspace";

import {
  getBankAccounts,
  getBankTransactions,
} from "@/lib/services/banking";

async function BankingContent() {
  const [accounts, transactions] = await Promise.all([
    getBankAccounts(),
    getBankTransactions(),
  ]);

  return (
    <BankingWorkspace
      accounts={accounts}
      transactions={transactions}
    />
  );
}

export default function BankingPage() {
  return (
    <main>

      <div className="mb-8">

        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          Financial management / Banking
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Follow every transaction.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Manage bank accounts, import statements
          and understand your financial movements.
        </p>

      </div>

      <Suspense
        fallback={
          <div className="animate-pulse rounded-2xl bg-white p-10">
            Loading banking workspace...
          </div>
        }
      >
        <BankingContent />
      </Suspense>

    </main>
  );
}
