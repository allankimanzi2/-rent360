import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import UnitForm from "@/components/dashboard/UnitForm";
import { getProperties } from "@/lib/services/properties";

import {
  getUnit,
  getAgentOptions,
} from "@/lib/services/units";

async function EditUnitContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [unit, properties, agents] =
    await Promise.all([
      getUnit(id),
      getProperties(),
      getAgentOptions(),
    ]);

  if (!unit) notFound();

  return (
    <main className="space-y-7">

      <Link
        href={`/dashboard/properties/${unit.property_id}`}
        className="inline-flex items-center gap-2 text-sm text-gray-600"
      >
        <ArrowLeft size={17} />
        Back to property
      </Link>

      <div>
        <p className="text-xs uppercase tracking-widest text-gray-500">
          Asset management / Edit unit
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Refine your space.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Update rental unit {unit.code}.
        </p>
      </div>

      <UnitForm
        unit={unit}
        properties={properties}
        agents={agents}
      />

    </main>
  );
}

export default function EditUnitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading rental unit...</p>}>
      <EditUnitContent params={params} />
    </Suspense>
  );
}
