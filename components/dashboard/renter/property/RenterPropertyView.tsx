"use client";

import { useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import {
  useRenterLeaseDetail,
  useRenterLeaseDetails,
} from "@/hooks/query/renter.hooks";
import { useRenterLeaseParam } from "@/hooks/useRenterLeaseParam";
import {
  formatLeasePropertyAddress,
  mapBackendLeaseStatusToLabel,
} from "@/utils/renter-core";
import { LeaseEmptyState } from "../lease/LeaseEmptyState";
import { PropertyDetailHeader } from "./PropertyDetailHeader";
import { RenterPropertySummaryCards } from "./RenterPropertySummaryCards";

export function RenterPropertyView() {
  const t = useTranslations("renter.property");
  const tLease = useTranslations("renter.lease");
  const leasesQuery = useRenterLeaseDetails();
  const leases = leasesQuery.data ?? [];
  const { activeLeaseId, setLeaseId } = useRenterLeaseParam(leases);
  const leaseQuery = useRenterLeaseDetail(activeLeaseId);
  const lease = leaseQuery.data ?? leases.find((item) => item.id === activeLeaseId);

  if (leasesQuery.isLoading) {
    return <SectionLoading message={t("loading")} />;
  }
  if (leasesQuery.isError || leaseQuery.isError) {
    return (
      <SectionError
        message={t("loadError")}
        onRetry={() => {
          void leasesQuery.refetch();
          void leaseQuery.refetch();
        }}
      />
    );
  }
  if (!lease) return <LeaseEmptyState />;

  const unitName = lease.unit?.displayName?.trim();
  const propertyName = unitName
    ? `${lease.property.title} · ${unitName}`
    : lease.property.title;

  return (
    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      {leases.length > 1 ? (
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="renter-property-lease"
            className="text-xs font-semibold text-ink"
          >
            {tLease("selectLeaseLabel")}
          </label>
          <select
            id="renter-property-lease"
            value={activeLeaseId ?? ""}
            onChange={(event) => setLeaseId(event.target.value)}
            className="h-9 border border-line bg-white px-3 text-xs font-medium text-ink"
          >
            {leases.map((item) => (
              <option key={item.id} value={item.id}>
                {item.property.title}
                {item.unit?.displayName ? ` · ${item.unit.displayName}` : ""}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <PropertyDetailHeader
        name={propertyName}
        address={formatLeasePropertyAddress(lease.property)}
        leaseStatus={mapBackendLeaseStatusToLabel(lease.status)}
      />
      <RenterPropertySummaryCards
        lease={lease}
        landlordName={lease.landlord.name}
      />
    </div>
  );
}
