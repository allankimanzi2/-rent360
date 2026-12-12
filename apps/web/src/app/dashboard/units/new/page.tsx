import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import UnitForm from "@/components/dashboard/UnitForm";
import { getProperties } from "@/lib/services/properties";
import { getAgentOptions } from "@/lib/services/units";

async function NewUnitContent({
  searchParams,
}: {
  searchParams: Promise<{
    property?: string;
  }>;
}) {
  const query = await searchParams;

  const [properties, agents] = await Promise.all([
    getProperties(),
    getAgentOptions(),
  ]);

  const selectedProperty = properties.find(
    property => property.id === query.property
  );

  return (
    <main className="space-y-7">

      <Link
        href="/dashboard/units"
        className="inline-flex items-center gap-2 text-sm text-gray-600"
      >
        <ArrowLeft size={17} />
        Back to rental units
      </Link>

      <div>
        <p className="text-xs uppercase tracking-widest text-gray-500">
          Asset management / New rental unit
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Every space matters.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Register a rental unit and define its rental potential.
        </p>
      </div>

      {properties.length === 0 ? (
        <div className="rounded-2xl bg-white p-8">
          <p>Register a property before adding rental units.</p>

          <Link
            href="/dashboard/properties/new"
            className="mt-5 inline-block text-[#36513e] underline"
          >
            Add property
          </Link>
        </div>
      ) : (
        <UnitForm
          properties={properties}
          agents={agents}
          propertyId={selectedProperty?.id}
        />
      )}

    </main>
  );
}

export default function NewUnitPage({
  searchParams,
}: {
  searchParams: Promise<{
    property?: string;
  }>;
}) {
  return (
    <Suspense fallback={<p>Loading rental unit form...</p>}>
      <NewUnitContent searchParams={searchParams} />
    </Suspense>
  );
}
