import { TenanciesPortfolioHeader } from "@/components/dashboard/landlord/tenancies/TenanciesPortfolioHeader";
import { TenanciesPortfolioView } from "@/components/dashboard/landlord/tenancies/TenanciesPortfolioView";
import { PropertyTenanciesView } from "@/components/dashboard/landlord/tenancies/property-view";

interface LandlordTenanciesPageProps {
  searchParams: Promise<{
    property?: string | string[];
    unit?: string | string[];
  }>;
}

export default async function LandlordTenanciesPage({
  searchParams,
}: LandlordTenanciesPageProps) {
  const { property, unit } = await searchParams;
  const rawPropertyId = Array.isArray(property) ? property[0] : property;
  const rawUnitId = Array.isArray(unit) ? unit[0] : unit;
  const propertyId = rawPropertyId?.trim();
  const unitId = rawUnitId?.trim();

  return (
    <main className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      {propertyId ? (
        <PropertyTenanciesView propertyId={propertyId} initialUnitId={unitId} />
      ) : (
        <>
          <TenanciesPortfolioHeader />
          <TenanciesPortfolioView />
        </>
      )}
    </main>
  );
}
