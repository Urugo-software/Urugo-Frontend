import { RentalHistoryOverview } from "@/components/dashboard/landlord/renter-history/RentalHistoryOverview";
import { RenterHistoryHeader } from "@/components/dashboard/landlord/renter-history/RenterHistoryHeader";

interface LandlordRenterHistoryPageProps {
  searchParams: Promise<{ leaseId?: string; action?: string }>;
}

export default async function LandlordRenterHistoryPage({
  searchParams,
}: LandlordRenterHistoryPageProps) {
  const params = await searchParams;
  const initialLeaseId =
    typeof params.leaseId === "string" && params.leaseId.trim()
      ? params.leaseId.trim()
      : undefined;
  const initialOpenCreate = params.action === "report" || Boolean(initialLeaseId);

  return (
    <main className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <RenterHistoryHeader />
      <RentalHistoryOverview
        initialLeaseId={initialLeaseId}
        initialOpenCreate={initialOpenCreate}
      />
    </main>
  );
}
