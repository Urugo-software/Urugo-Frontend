"use client";

import { useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { useRenterLeasesQuery } from "@/hooks/query/renter-payments.hooks";
import { useRenterLeaseParam } from "@/hooks/useRenterLeaseParam";
import { PayRentFlow } from "./PayRentFlow";
import { PayRentHeader } from "./PayRentHeader";

export function PayRentView() {
  const t = useTranslations("renter.payments.payRentLive");
  const leasesQ = useRenterLeasesQuery();
  const leases = leasesQ.data ?? [];
  const { activeLeaseId, setLeaseId } = useRenterLeaseParam(leases);

  if (leasesQ.isLoading) return <SectionLoading message={t("loading")} />;
  if (leasesQ.isError) return <SectionError message={t("loadError")} onRetry={() => void leasesQ.refetch()} />;

  if (!activeLeaseId) {
    return (
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-20 sm:p-8">
        <PayRentHeader leaseId={activeLeaseId} />
        <div className="border border-line bg-white p-6 text-sm text-body">{t("noEligibleLeases")}</div>
      </div>
    );
  }

  return <PayRentFlow key={activeLeaseId} leases={leases} activeLeaseId={activeLeaseId} onLeaseChange={setLeaseId} />;
}
