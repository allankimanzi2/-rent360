import { Suspense } from "react";
import { connection } from "next/server";
import { getProperties } from "@/lib/services/properties";
import PropertyDirectory from "@/components/dashboard/PropertyDirectory";

async function PropertyContent() {
  await connection();

  const properties = await getProperties();

  return <PropertyDirectory properties={properties} />;
}

export default function PropertiesPage() {
  return (
    <main>
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          Asset management / 01
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          Every property.
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          A complete perspective on your property developments.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="animate-pulse rounded-2xl bg-white p-8">
            Loading property directory...
          </div>
        }
      >
        <PropertyContent />
      </Suspense>
    </main>
  );
}
