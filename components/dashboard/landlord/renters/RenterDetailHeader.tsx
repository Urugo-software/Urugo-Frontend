"use client";

import { Info, Phone, ShieldCheck, UserMinus, XCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { LandlordRenterView } from "@/types/landlord-renter";
import { summarizeRenterTenancies } from "@/utils/renter-tenancy";

interface RenterDetailHeaderProps {
  renter: LandlordRenterView;
  isCancelling?: boolean;
  isRemoving?: boolean;
  onRequestCancelRegistration?: () => void;
  onRequestRemoveRenter?: () => void;
}

export function RenterDetailHeader({
  renter,
  isCancelling = false,
  isRemoving = false,
  onRequestCancelRegistration,
  onRequestRemoveRenter,
}: RenterDetailHeaderProps) {
  const t = useTranslations("landlord.renters.detail");
  const tList = useTranslations("landlord.renters.list");
  const tRemoval = useTranslations("landlord.renters.removal");
  const locale = useLocale() as AppLocale;
  const summary = summarizeRenterTenancies(renter.leases);
  const { canRemove, canCancelRegistration, blockReason } = renter.removalEligibility;

  const relationship: { label: string; tone: StatusTone } =
    summary.activeCount > 0
      ? { label: t("relationshipActiveTenancy"), tone: "success" }
      : summary.pendingLeases.length > 0
        ? { label: t("relationshipPendingTenancy"), tone: "warning" }
        : summary.historicalLeases.length > 0
          ? { label: t("relationshipHistorical"), tone: "neutral" }
          : renter.registrationStatus !== "ACTIVATED"
            ? { label: tList(`registrationStatus.${renter.registrationStatus}`), tone: renter.registrationStatus === "CANCELLED" || renter.registrationStatus === "EXPIRED" ? "neutral" : "warning" }
            : { label: renter.associationStatus === "ACTIVE" ? t("relationshipAssociated") : t("relationshipHistorical"), tone: renter.associationStatus === "ACTIVE" ? "info" : "neutral" };

  return (
    <section className="space-y-5 border border-line bg-white p-6 shadow-2xs">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex min-w-0 items-center gap-4">
          <UserAvatar src={renter.avatar} name={renter.name} className="size-16 sm:size-20" />
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="text-xl font-bold text-ink sm:text-2xl">{renter.name}</h1>
              {renter.emailVerified && (
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-success">
                  <ShieldCheck aria-hidden="true" className="size-4" />{t("emailVerified")}
                </span>
              )}
            </div>
            <p className="inline-flex items-center gap-1.5 text-sm text-body">
              <Phone aria-hidden="true" className="size-4 text-faint" />
              <span>{renter.phone || t("noPhone")}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <div>
            <span className="block text-[12.5px] font-semibold uppercase tracking-wider text-faint">{t("activeTenanciesLabel")}</span>
            <span className="mt-1 block font-ibm text-base font-bold text-brand">{summary.activeCount}</span>
          </div>
          <div>
            <span className="block text-[12.5px] font-semibold uppercase tracking-wider text-faint">{t("monthlyRentLabel")}</span>
            <span className="mt-1 block font-ibm text-base font-bold text-brand">
              {summary.activeCount > 0 ? formatRwfLocalized(summary.totalActiveMonthlyRent, locale) : "—"}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4 text-sm text-body">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <div className="inline-flex items-center gap-1.5">
            <span>{t("relationshipLabel")}</span>
            <StatusBadge label={relationship.label} tone={relationship.tone} />
          </div>
          <div>
            {t("associationLabel")}{" "}
            <strong className="font-semibold text-ink">
              {renter.associationStatus === "ACTIVE" ? t("associationActive") : renter.associationStatus === "ENDED" ? t("associationEnded") : t("associationNone")}
            </strong>
          </div>
          <div>
            {t("pastTenanciesLabel")} <strong className="font-semibold text-ink">{summary.historicalLeases.length}</strong>
          </div>
        </div>

        {canRemove && onRequestRemoveRenter ? (
          <button type="button" disabled={isRemoving} onClick={onRequestRemoveRenter} className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-line bg-white px-3 text-xs font-semibold text-rose-700 transition-colors hover:border-rose-300 hover:bg-rose-50 disabled:opacity-60">
            <UserMinus aria-hidden="true" className="size-3.5" />
            <span>{isRemoving ? tRemoval("removing") : tRemoval("actionBtn")}</span>
          </button>
        ) : canCancelRegistration && onRequestCancelRegistration ? (
          <button type="button" disabled={isCancelling} onClick={onRequestCancelRegistration} className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-line bg-white px-3 text-xs font-semibold text-rose-700 transition-colors hover:border-rose-300 hover:bg-rose-50 disabled:opacity-60">
            <XCircle aria-hidden="true" className="size-3.5" />
            <span>{isCancelling ? t("cancellingRegistration") : t("cancelRegistrationBtn")}</span>
          </button>
        ) : blockReason ? (
          <p className="inline-flex items-center gap-1.5 text-xs text-faint">
            <Info aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{tRemoval(`blockedReasons.${blockReason}`)}</span>
          </p>
        ) : null}
      </div>
    </section>
  );
}
