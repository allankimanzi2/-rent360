import { Suspense } from "react";
import { connection } from "next/server";

import InvoiceGenerator from "@/components/dashboard/InvoiceGenerator";
import InvoiceDirectory from "@/components/dashboard/InvoiceDirectory";

import {
  getInvoices,
} from "@/lib/services/invoices";

async function InvoiceContent() {
  await connection();

  const invoices = await getInvoices();

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find(
    part => part.type === "year"
  )?.value;

  const month = parts.find(
    part => part.type === "month"
  )?.value;

  const currentMonth = `${year}-${month}`;

  return (
    <div className="space-y-8">

      <InvoiceGenerator
        currentMonth={currentMonth}
      />

      <InvoiceDirectory
        invoices={invoices}
        currentMonth={currentMonth}
      />

    </div>
  );
}

export default function InvoicesPage() {
  return (
    <main>

      <div className="mb-8">

        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          Financial management / Invoicing
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Clarity in every collection.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Generate rental obligations and manage
          monthly billing cycles.
        </p>

      </div>

      <Suspense
        fallback={
          <div className="animate-pulse rounded-2xl bg-white p-10">
            Loading financial records...
          </div>
        }
      >
        <InvoiceContent />
      </Suspense>

    </main>
  );
}
