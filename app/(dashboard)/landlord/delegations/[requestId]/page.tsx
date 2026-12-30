import { LandlordDelegationReviewView } from "@/components/dashboard/landlord/delegations/LandlordDelegationReviewView";

export default async function LandlordDelegationRequestPage({
  params,
}: {
  params: Promise<{ requestId: string }>;
}) {
  const { requestId } = await params;
  return <LandlordDelegationReviewView requestId={requestId} />;
}
