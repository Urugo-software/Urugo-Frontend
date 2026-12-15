import { DisputeDetailsView } from "@/components/dashboard/landlord/renter-history/DisputeDetailsView";

export default async function IssueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="min-h-0 flex-1 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <DisputeDetailsView issueId={id} />
    </main>
  );
}
