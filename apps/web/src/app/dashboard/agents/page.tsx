import { Suspense } from "react";
import { ContactListPage } from "@/components/dashboard/ContactPages";

export default function Page() {
  return (
    <Suspense fallback={<p>Loading agents...</p>}>
      <ContactListPage kind="agents" />
    </Suspense>
  );
}
