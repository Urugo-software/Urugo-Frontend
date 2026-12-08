"use client";

import { FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import type { LandlordRenterLease } from "@/types/landlord-renter";
import { summarizeRenterTenancies } from "@/utils/renter-tenancy";
import { RenterLeaseCard } from "./RenterLeaseCard";

interface RenterLeasesSectionProps {
  leases: LandlordRenterLease[];
  busyLeaseId?: string | null;
  onActivatePendingLease?: (lease: LandlordRenterLease) => void;
  onCancelPendingLease?: (lease: LandlordRenterLease) => void;
}

export function RenterLeasesSection({
  leases,
  busyLeaseId = null,
  onActivatePendingLease,
  onCancelPendingLease,
}: RenterLeasesSectionProps) {
  const t = useTranslations("landlord.renters.detail.leases");
  const summary = summarizeRenterTenancies(leases);

  return (
    <section className="space-y-5 border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("heading")}</h3>
        <p className="mt-1 text-sm font-semibold text-ink">{t("subtitle")}</p>
      </div>

      {leases.length === 0 ? (
        <EmptyStateBox icon={FileText} title={t("emptyTitle")} description={t("emptyDesc")} />
      ) : (
        <div className="space-y-5">
          {summary.activeLeases.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("activeHeading")}</h4>
              {summary.activeLeases.map((lease) => (
                <RenterLeaseCard key={lease.id} lease={lease} />
              ))}
            </div>
          )}

          {summary.pendingLeases.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("pendingHeading")}</h4>
              {summary.pendingLeases.map((lease) => (
                <RenterLeaseCard
                  key={lease.id}
                  lease={lease}
                  isBusy={busyLeaseId === lease.id}
                  onActivatePendingLease={onActivatePendingLease}
                  onCancelPendingLease={onCancelPendingLease}
                />
              ))}
            </div>
          )}

          {summary.historicalLeases.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("historicalHeading")}</h4>
              {summary.historicalLeases.map((lease) => (
                <RenterLeaseCard key={lease.id} lease={lease} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
