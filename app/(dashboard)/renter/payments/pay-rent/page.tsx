import { Suspense } from "react";
import { PayRentView } from "@/components/dashboard/renter/payments/PayRentView";
import SectionLoading from "@/components/shared/SectionLoading";

export default function PayRentPage() {
  return (
    <main className="flex flex-1 flex-col min-h-0 min-w-0 overflow-hidden bg-white h-full">
      <Suspense fallback={<SectionLoading />}>
        <PayRentView />
      </Suspense>
    </main>
  );
}
