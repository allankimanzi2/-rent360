import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import PropertyForm from "@/components/dashboard/PropertyForm";
import { getProperty } from "@/lib/services/properties";

async function EditPropertyContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const property = await getProperty(id);

  if (!property) {
    notFound();
  }

  return (
    <main className="space-y-7">

      <Link
        href={`/dashboard/properties/${property.id}`}
        className="inline-flex items-center gap-2 text-sm text-gray-600"
      >
        <ArrowLeft size={17} />
        Back to property
      </Link>

      <div>
        <p className="text-xs uppercase tracking-widest text-gray-500">
          Asset management / Edit development
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Edit property.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Update {property.name}.
        </p>
      </div>

      <PropertyForm property={property} />

    </main>
  );
}

export default function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading property...</p>}>
      <EditPropertyContent params={params} />
    </Suspense>
  );
}
