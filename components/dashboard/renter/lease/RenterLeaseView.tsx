"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { useRenterLeaseAgreements } from "@/hooks/query/lease-agreements.hooks";
import {
  useRenterLeaseDetail,
  useRenterLeaseDetails,
} from "@/hooks/query/renter.hooks";
import { getStatusTranslationKey } from "@/i18n/status-map";
import {
  mapBackendLeaseStatusToLabel,
  selectPrimaryRenterLease,
} from "@/utils/renter-core";
import { LeaseAgreementSection } from "./LeaseAgreementSection";
import { LeaseDetailsGrid } from "./LeaseDetailsGrid";
import { LeaseEmptyState } from "./LeaseEmptyState";
import { LeasePageHeader } from "./LeasePageHeader";

export function RenterLeaseView() {
  const t = useTranslations("renter.lease");
  const tStatuses = useTranslations("common.statuses");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const leasesQ = useRenterLeaseDetails();
  const agreementsQ = useRenterLeaseAgreements();

  const leases = leasesQ.data ?? [];
  const selectedFromList = selectPrimaryRenterLease(leases, selectedId);
  const activeLeaseId = selectedFromList?.id ?? null;
  const leaseDetailQ = useRenterLeaseDetail(activeLeaseId);

  if (leasesQ.isLoading) return <SectionLoading message={t("loading")} />;
  if (leasesQ.isError) {
    return (
      <SectionError
        message={t("loadError")}
        onRetry={() => void leasesQ.refetch()}
      />
    );
  }

  const lease = leaseDetailQ.data ?? selectedFromList;
  if (!lease) return <LeaseEmptyState />;

  const matchedAgreement =
    (agreementsQ.data ?? []).find((agr) => agr.leaseId === lease.id) ?? null;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      {leases.length > 1 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <label
            htmlFor="renter-lease-selector"
            className="text-xs font-semibold text-ink"
          >
            {t("selectLeaseLabel")}
          </label>
          <select
            id="renter-lease-selector"
            value={lease.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="h-9 border border-line bg-white px-3 text-xs font-medium text-ink"
          >
            {leases.map((item) => {
              const label = mapBackendLeaseStatusToLabel(item.status);
              const statusKey = getStatusTranslationKey(label);
              const translated = statusKey ? tStatuses(statusKey) : label;
              return (
                <option key={item.id} value={item.id}>
                  {item.property.title} ({translated})
                </option>
              );
            })}
          </select>
        </div>
      )}

      <LeasePageHeader lease={lease} agreement={matchedAgreement} />
      <LeaseDetailsGrid lease={lease} agreement={matchedAgreement} />
      <LeaseAgreementSection
        agreement={matchedAgreement}
        isLoading={agreementsQ.isLoading}
        isError={agreementsQ.isError}
        onRetry={() => void agreementsQ.refetch()}
      />
    </div>
  );
}
