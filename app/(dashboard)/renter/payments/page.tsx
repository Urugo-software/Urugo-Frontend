import { Suspense } from "react";
import { RenterPaymentsView } from "@/components/dashboard/renter/payments/RenterPaymentsView";
import SectionLoading from "@/components/shared/SectionLoading";

export default function RenterPaymentsPage() {
  return (
    <main className="flex flex-1 flex-col min-h-0 min-w-0 overflow-hidden bg-white h-full">
      <Suspense fallback={<SectionLoading />}>
        <RenterPaymentsView />
      </Suspense>
    </main>
  );
}
