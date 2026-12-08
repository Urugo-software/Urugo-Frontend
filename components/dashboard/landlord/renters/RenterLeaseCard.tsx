import Link from "next/link";
import { CheckCircle2, ExternalLink, FileText, XCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { LandlordRenterLease } from "@/types/landlord-renter";
import { toSafeHttpUrl } from "@/utils/renter-tenancy";

const statusTone: Record<LandlordRenterLease["status"], StatusTone> = {
  ACTIVE: "success",
  GRACE_PERIOD: "success",
  PENDING: "warning",
  INACTIVE: "neutral",
  EXPIRED: "neutral",
  TERMINATED: "danger",
};

interface RenterLeaseCardProps {
  lease: LandlordRenterLease;
  isBusy?: boolean;
  onActivatePendingLease?: (lease: LandlordRenterLease) => void;
  onCancelPendingLease?: (lease: LandlordRenterLease) => void;
}

export function RenterLeaseCard({
  lease,
  isBusy = false,
  onActivatePendingLease,
  onCancelPendingLease,
}: RenterLeaseCardProps) {
  const t = useTranslations("landlord.renters.detail.leases");
  const locale = useLocale() as AppLocale;
  const contractUrl = toSafeHttpUrl(lease.contractUrl);
  const isPending = lease.status === "PENDING";

  return (
    <article className="border border-line bg-white p-4 shadow-2xs sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h5 className="text-sm font-bold text-ink">{lease.propertyTitle}</h5>
          <p className="mt-0.5 text-xs text-faint">
            {lease.unitName ? t("unitLabel", { unit: lease.unitName }) : lease.unitId ? t("unitUnnamed") : t("noUnit")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge label={t(`status.${lease.status}`)} tone={statusTone[lease.status]} />
          {isPending && onActivatePendingLease && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onActivatePendingLease(lease)}
              className="inline-flex h-7 cursor-pointer items-center gap-1 border border-ink bg-ink px-2.5 text-xs font-semibold text-white transition-colors hover:bg-black disabled:opacity-60"
            >
              <CheckCircle2 aria-hidden="true" className="size-3.5" />
              <span>{isBusy ? t("activatingLease") : t("activatePendingLease")}</span>
            </button>
          )}
          {isPending && onCancelPendingLease && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onCancelPendingLease(lease)}
              className="inline-flex h-7 cursor-pointer items-center gap-1 border border-line bg-white px-2.5 text-xs font-semibold text-rose-700 transition-colors hover:border-rose-300 hover:bg-rose-50 disabled:opacity-60"
            >
              <XCircle aria-hidden="true" className="size-3.5" />
              <span>{isBusy ? t("cancellingLease") : t("cancelPendingLease")}</span>
            </button>
          )}
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 sm:grid-cols-4">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-faint">{t("monthlyRent")}</dt>
          <dd className="mt-1 font-ibm text-sm font-bold text-ink">{formatRwfLocalized(lease.monthlyRent, locale)}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-faint">{t("securityDeposit")}</dt>
          <dd className="mt-1 font-ibm text-sm font-bold text-ink">{formatRwfLocalized(lease.securityDeposit, locale)}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-faint">{t("starts")}</dt>
          <dd className="mt-1 text-sm font-semibold text-ink">{formatDateLocalized(lease.startDate, locale)}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-faint">{t("ends")}</dt>
          <dd className="mt-1 text-sm font-semibold text-ink">
            {lease.endDate ? formatDateLocalized(lease.endDate, locale) : t("openEnded")}
          </dd>
        </div>
      </dl>

      {(lease.agreementId || contractUrl) && (
        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line pt-3">
          {lease.agreementId && (
            <Link href={`/landlord/agreements/${encodeURIComponent(lease.agreementId)}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink hover:underline">
              <FileText aria-hidden="true" className="size-3.5" />
              <span>{t("viewAgreement")}</span>
            </Link>
          )}
          {contractUrl && (
            <a href={contractUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue hover:underline">
              <ExternalLink aria-hidden="true" className="size-3.5" />
              <span>{t("contractLink")}</span>
            </a>
          )}
        </div>
      )}
    </article>
  );
}
