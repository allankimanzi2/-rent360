import { Suspense } from "react";
import { ContactListPage } from "@/components/dashboard/ContactPages";

export default function Page() {
  return (
    <Suspense fallback={<p>Loading tenants...</p>}>
      <ContactListPage kind="tenants" />
    </Suspense>
  );
}
