import { Suspense } from "react";
import { ContactEditorPage } from "@/components/dashboard/ContactPages";

async function Content({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <ContactEditorPage kind="tenants" id={id} />
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading contact...</p>}>
      <Content params={params} />
    </Suspense>
  );
}
