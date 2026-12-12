import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import PropertyForm from "@/components/dashboard/PropertyForm";
import { requireOwner } from "@/lib/auth/session";

async function NewPropertyContent() {
  await requireOwner();

  return (
    <main className="space-y-7">

      <Link
        href="/dashboard/properties"
        className="inline-flex items-center gap-2 text-sm text-gray-600"
      >
        <ArrowLeft size={17} />
        Back to properties
      </Link>

      <div>
        <p className="text-xs uppercase tracking-widest text-gray-500">
          Asset management / New development
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Make space for more.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Register a new property in your portfolio.
        </p>
      </div>

      <PropertyForm />

    </main>
  );
}

export default function NewPropertyPage() {
  return (
    <Suspense fallback={<p>Loading property form...</p>}>
      <NewPropertyContent />
    </Suspense>
  );
}
