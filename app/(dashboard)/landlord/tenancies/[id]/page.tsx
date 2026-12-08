import { TenancyDetailView } from "@/components/dashboard/landlord/tenancies/TenancyDetailView";

interface TenancyDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ fromProperty?: string | string[] }>;
}

export default async function TenancyDetailPage({
  params,
  searchParams,
}: TenancyDetailPageProps) {
  const [{ id }, { fromProperty }] = await Promise.all([params, searchParams]);
  const rawFromProperty = Array.isArray(fromProperty)
    ? fromProperty[0]
    : fromProperty;

  return (
    <main className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <TenancyDetailView
        leaseId={id}
        fromPropertyId={rawFromProperty?.trim()}
      />
    </main>
  );
}
