"use client";

import { useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { Card, CardContent } from "@/components/ui/card";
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
  if (leasesQ.isError) {
    return <SectionError message={t("loadError")} onRetry={() => void leasesQ.refetch()} />;
  }

  if (!activeLeaseId) {
    return (
      <div className="min-h-0 flex-1 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-6 md:p-8">
        <div className="mx-auto max-w-3xl space-y-5">
          <PayRentHeader leaseId={activeLeaseId} />
          <Card className="rounded-none border-line bg-white py-0 shadow-2xs">
            <CardContent className="p-6 text-sm text-body">{t("noEligibleLeases")}</CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return <PayRentFlow key={activeLeaseId} leases={leases} activeLeaseId={activeLeaseId} onLeaseChange={setLeaseId} />;
}
