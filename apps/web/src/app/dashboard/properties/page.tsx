import Link from "next/link";
import { Plus } from "lucide-react";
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
      <div className="mb-5 flex justify-end">
    <Link
    href="/dashboard/properties/new"
    className="inline-flex items-center gap-3 rounded-full bg-[#101c18] px-6 py-4 text-sm font-semibold text-[#c9edb4]"
    >
      <Plus size={19} />
      Add property
      </Link>
    </div>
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
