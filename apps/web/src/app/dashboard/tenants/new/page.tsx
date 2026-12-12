import { Suspense } from "react";
import { ContactEditorPage } from "@/components/dashboard/ContactPages";

export default function Page() {
  return (
    <Suspense fallback={<p>Preparing registration form...</p>}>
      <ContactEditorPage kind="tenants" />
    </Suspense>
  );
}
